'use client';

import { useState, useEffect, useMemo } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import DashboardShell from '@/components/DashboardShell';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/app-ui/table';
import { Button } from '@/components/app-ui/button';
import { Badge } from '@/components/app-ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/app-ui/dialog';
import { Input } from '@/components/app-ui/input';
import { Label } from '@/components/app-ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/app-ui/select';
import { Switch } from '@/components/app-ui/switch';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '@/components/app-ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/app-ui/alert-dialog';
import { MoreHorizontal, Pencil, Trash2, Mail, UserPlus, Search, Filter, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent } from '@/components/app-ui/card';
import { cn } from '@/lib/utils';
import React from 'react';
import { useAuthSync } from '@/components/AuthProvider';
import { DEPARTMENT_OPTIONS, getDepartmentLabel } from '@/lib/departments';

// Memoized Form Components to prevent lag
const UserFormFields = React.memo(({ formData, setFormData, activeManagers, isEdit = false, selectedUser = null, handleResetPassword = null }: any) => {
  const [showTempPassword, setShowTempPassword] = useState(false);
  return (
    <div className="space-y-4 py-4 transition-opacity duration-150">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name" className="text-body font-normal">Full Name</Label>
        <Input 
          value={formData.name} 
          onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
          required 
          placeholder="John Doe" 
          className="text-body" 
        />
      </div>
      
      {!isEdit && (
        <>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-body font-normal">Email</Label>
            <Input 
              type="email" 
              value={formData.email} 
              onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
              required 
              placeholder="john@example.com" 
              className="text-body" 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-body font-normal">Temporary Password</Label>
            <div className="relative">
              <Input 
                type={showTempPassword ? 'text' : 'password'} 
                value={formData.password} 
                onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                required 
                minLength={6} 
                placeholder="At least 6 characters"
                className="text-body pr-10" 
              />
              <button
                type="button"
                onClick={() => setShowTempPassword((v) => !v)}
                aria-label={showTempPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-text hover:text-heading transition-colors cursor-pointer"
              >
                {showTempPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-[11px] text-muted-text">Minimum 6 characters. Users can change this later in Settings.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="role" className="text-body font-normal">Role</Label>
            <Select value={formData.role} onValueChange={(val) => setFormData({ ...formData, role: val })}>
              <SelectTrigger className="text-body w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="MANAGER" className="text-body">Manager</SelectItem>
                <SelectItem value="AUDITOR" className="text-body">Auditor</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {(formData.role === 'MANAGER' || (isEdit && selectedUser?.role === 'MANAGER')) && (
        <div className="space-y-2">
          <Label className="text-body font-normal">
            Departments <span className="text-muted-text text-xs">(optional)</span>
          </Label>
          <p className="text-[11px] text-muted-text leading-snug">
            Auto-routes failed tasks from matching checklists. Leave empty if they handle all.
          </p>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {DEPARTMENT_OPTIONS.filter((opt) => opt.value !== 'custom').map((opt) => {
              const current: string[] = Array.isArray(formData.departments) ? formData.departments : [];
              const selected = current.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    const next = selected
                      ? current.filter((d) => d !== opt.value)
                      : [...current, opt.value];
                    setFormData({ ...formData, departments: next });
                  }}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors',
                    selected
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-text border-border/60 hover:border-primary/40 hover:text-foreground'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(formData.role === 'AUDITOR' || (isEdit && selectedUser?.role === 'AUDITOR')) && (
        <>
          <div className="space-y-2">
            <Label htmlFor="managerId" className="text-body font-normal">Assigned Manager</Label>
            <Select value={formData.managerId} onValueChange={(val) => setFormData({ ...formData, managerId: val })} required>
              <SelectTrigger className="text-body w-full"><SelectValue placeholder="Select active manager" /></SelectTrigger>
              <SelectContent>
                {activeManagers.length === 0 ? (
                  <SelectItem value="none" disabled className="text-muted-text">No active managers found</SelectItem>
                ) : (
                  activeManagers.map((m: any) => <SelectItem key={m.id} value={m.id} className="text-body">{m.name}</SelectItem>)
                )}
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {isEdit && handleResetPassword && (
        <div className="pt-4 border-t mt-6">
          <Button
            type="button"
            variant="outline"
            className="w-full text-xs gap-2 h-10"
            onClick={() => handleResetPassword(selectedUser.email)}
          >
            <Mail className="h-3.5 w-3.5" />
            Send Password Reset Email
          </Button>
        </div>
      )}
    </div>
  );
});

UserFormFields.displayName = 'UserFormFields';

export default function AdminUsersPage() {
  const { isSynced, orgId } = useAuthSync();
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [managerFilter, setManagerFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [orgLocations, setOrgLocations] = useState<any[]>([]);

  // Form states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'MANAGER',
    managerId: '',
    departments: [] as string[],
  });

  const [editFormData, setEditFormData] = useState({
    name: '',
    managerId: '',
    departments: [] as string[],
    isFlashmobEnabled: false,
  });


  const fetchData = async () => {
    if (!isSynced || !orgId) return;
    try {
      const q = query(
        collection(db, 'users'),
        where('organizationId', '==', orgId)
      );
      const usersSnap = await getDocs(q);
      const fetchedUsers: any[] = [];
      usersSnap.forEach((doc) => {
        fetchedUsers.push({ id: doc.id, ...doc.data() });
      });
      fetchedUsers.sort((a, b) => a.name.localeCompare(b.name));
      setUsers(fetchedUsers);

      const qLoc = query(
        collection(db, 'locations'),
        where('organizationId', '==', orgId)
      );
      const locationsSnap = await getDocs(qLoc);
      const fetchedLocations: any[] = [];
      locationsSnap.forEach((doc) => {
        fetchedLocations.push({ id: doc.id, ...doc.data() });
      });
      fetchedLocations.sort((a, b) => a.name.localeCompare(b.name));
      setOrgLocations(fetchedLocations);
    } catch (err) {
      console.error('Error fetching users/locations:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [orgId, isSynced]);

  const handleToggleActive = async (userId: string, currentStatus: boolean) => {
    try {
      await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: userId, isActive: !currentStatus })
      });
      await fetchData();
    } catch (err) {
      console.error('Failed to toggle status', err);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          organizationId: orgId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create user');
      
      await fetchData();
      setFormData({ name: '', email: '', password: '', role: 'MANAGER', managerId: '', departments: [] });
      setIsCreateOpen(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: selectedUser.id,
          ...editFormData,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update user');

      await fetchData();
      setIsEditOpen(false);
      setSelectedUser(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/users?uid=${selectedUser.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete user');
      
      await fetchData();
      setIsDeleteOpen(false);
      setSelectedUser(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (userEmail: string) => {
    setError('');
    setSuccess('');
    try {
      await sendPasswordResetEmail(auth, userEmail);
      setSuccess(`Reset email sent to ${userEmail}`);
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      setError(err.message);
    }
  };



  const activeManagers = useMemo(() => {
    return users.filter(
      (u) => String(u.role ?? '').toUpperCase() === 'MANAGER' && u.isActive !== false
    );
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(u.role ?? '').toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (managerFilter !== 'all') {
        if (u.role !== 'AUDITOR' || u.managerId !== managerFilter) return false;
      }

      if (locationFilter !== 'all') {
        const loc = orgLocations.find(l => l.id === locationFilter);
        if (!loc) return false;
        const assignedIds = loc.assignedManagerIds || (loc.assignedManagerId ? [loc.assignedManagerId] : []);

        if (u.role === 'AUDITOR' && !assignedIds.includes(u.managerId)) return false;
        if (u.role === 'MANAGER' && !assignedIds.includes(u.id)) return false;
        if (u.role === 'ADMIN') return false;
      }

      return true;
    });
  }, [users, searchQuery, managerFilter, locationFilter, orgLocations]);

  return (
    <DashboardShell role="admin">
      <div className="dashboard-page-container">
        <div className="page-header-section flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="page-heading">Users</h1>
            <p className="body-text text-muted-text">Manage users, roles and permissions.</p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button
                size="default"
                className="h-9 px-4 font-medium text-[13px] gap-2"
              >
                <UserPlus className="h-4 w-4" />
                <span>Add User</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] transition-all duration-150">
              <DialogHeader>
                <DialogTitle className="font-semibold text-heading">Add User</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateUser}>
                <UserFormFields 
                  formData={formData} 
                  setFormData={setFormData} 
                  activeManagers={activeManagers} 
                />
                {error && <p className="text-sm text-destructive mb-4">{error}</p>}
                <DialogFooter>
                  <Button type="submit" disabled={loading} className="w-full h-10 text-[13px] font-medium transition-all active:scale-[0.98]">
                    {loading ? 'Adding...' : 'Add User'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {success && <div className="bg-success/10 border border-success/50 text-success p-3 rounded-md text-sm font-normal animate-in fade-in slide-in-from-top-1">{success}</div>}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="search-wrapper">
            <Search className="search-icon" />
            <Input
              placeholder="Search users by name, email, or role..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className={cn(
                "filter-btn",
                (managerFilter !== 'all' || locationFilter !== 'all') && "text-primary border-primary/20 bg-primary/5"
              )}>
                <Filter className="h-4 w-4" />
                Filters
                {(managerFilter !== 'all' || locationFilter !== 'all') && (
                  <Badge variant="secondary" className="ml-1 px-1 py-0 h-4 text-[10px] rounded-sm">1</Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              <DropdownMenuLabel>Filter by Manager</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={managerFilter} onValueChange={(val) => { setManagerFilter(val); setLocationFilter('all'); }}>
                <DropdownMenuRadioItem value="all">All Managers</DropdownMenuRadioItem>
                {activeManagers.map(m => (
                  <DropdownMenuRadioItem key={m.id} value={m.id}>{m.name}</DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>

              <DropdownMenuSeparator />

              <DropdownMenuLabel>Filter by Location</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={locationFilter} onValueChange={(val) => { setLocationFilter(val); setManagerFilter('all'); }}>
                <DropdownMenuRadioItem value="all">All Locations</DropdownMenuRadioItem>
                {orgLocations.map((loc: any) => (
                  <DropdownMenuRadioItem key={loc.id} value={loc.id}>{loc.name}</DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Card className="standard-card">
          <Table>
            <TableHeader className="standard-table-header">
              <TableRow className="hover:bg-transparent">
                <TableHead className="standard-table-head">Name</TableHead>
                <TableHead className="standard-table-head">Email</TableHead>
                <TableHead className="standard-table-head">Role</TableHead>
                <TableHead className="standard-table-head">Status</TableHead>
                <TableHead className="standard-table-head text-right w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="standard-table-cell h-32 text-center text-muted-foreground">
                    No users found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className="standard-table-row group">
                    <TableCell className="standard-table-cell font-normal text-heading">
                      <div className="flex flex-col gap-1">
                        <span>{user.name}</span>
                        {user.role === 'MANAGER' && Array.isArray(user.departments) && user.departments.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {user.departments.map((d: string) => (
                              <span
                                key={d}
                                className="inline-flex items-center rounded-full bg-muted/50 px-2 py-0 text-[10px] font-medium text-muted-text"
                              >
                                {getDepartmentLabel(d)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="standard-table-cell text-muted-foreground">{user.email}</TableCell>
                    <TableCell className="standard-table-cell">
                      <Badge
                        variant={user.role === 'ADMIN' ? 'default' : user.role === 'MANAGER' ? 'secondary' : 'outline'}
                        className={cn(
                          "status-badge-sm font-normal",
                          user.role === 'ADMIN' ? "bg-primary text-primary-foreground" :
                          user.role === 'MANAGER' ? "bg-primary/10 text-primary border-none" : "bg-muted/40 text-foreground"
                        )}
                      >
                        {String(user.role ?? '')
                          .toLowerCase()
                          .replace(/^\w/, (c) => c.toUpperCase())}
                      </Badge>
                    </TableCell>
                    <TableCell className="standard-table-cell">
                      <div className="flex items-center">
                        <Switch
                          checked={user.isActive !== false}
                          onCheckedChange={() =>
                            handleToggleActive(user.id, user.isActive !== false)
                          }
                          disabled={user.role === 'ADMIN'}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedUser(user);
                            setEditFormData({
                              name: user.name,
                              managerId: user.managerId || '',
                              departments: Array.isArray(user.departments) ? user.departments : [],
                              isFlashmobEnabled: user.isFlashmobEnabled === true
                            });
                            setIsEditOpen(true);
                          }} disabled={user.role === 'ADMIN'}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => {
                            setSelectedUser(user);
                            setIsDeleteOpen(true);
                          }} disabled={user.role === 'ADMIN'}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="sm:max-w-[425px] transition-all duration-150">
            <DialogHeader>
              <DialogTitle className="font-semibold text-heading">Edit User</DialogTitle>
              <DialogDescription className="text-muted-text">Update the details for {selectedUser?.name}.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleEditUser}>
              <UserFormFields 
                formData={editFormData} 
                setFormData={setEditFormData} 
                activeManagers={activeManagers} 
                isEdit={true}
                selectedUser={selectedUser}
                handleResetPassword={handleResetPassword}
              />
              
              {error && <p className="text-sm text-destructive mb-4">{error}</p>}
              <DialogFooter>
                <div className="flex w-full gap-3 pt-2">
                  <Button type="button" variant="ghost" className="flex-1 h-10 text-[13px]" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={loading} className="flex-1 h-10 text-[13px] font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-all active:scale-[0.98]">
                    {loading ? 'Updating...' : 'Save Changes'}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="font-semibold text-heading">Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription className="text-body font-normal">
                This will permanently delete <strong className="font-medium text-heading">{selectedUser?.name}</strong> from both Firebase Authentication and the database.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setSelectedUser(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteUser} className="bg-destructive hover:bg-destructive/90 text-white font-medium" disabled={loading}>
                {loading ? 'Deleting...' : 'Delete User'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardShell>
  );
}
