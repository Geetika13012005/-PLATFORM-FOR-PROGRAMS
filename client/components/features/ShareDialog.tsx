import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Copy, Share2, Users, Link as LinkIcon, Mail } from 'lucide-react';

interface ShareDialogProps {
  notebookId: string;
  notebookTitle: string;
  currentSharing?: 'private' | 'link' | 'public';
}

export default function ShareDialog({ notebookId, notebookTitle, currentSharing = 'private' }: ShareDialogProps) {
  const [sharing, setSharing] = useState(currentSharing);
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [sharedUsers, setSharedUsers] = useState<Array<{ email: string; permission: string }>>([]);
  const [linkCopied, setLinkCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const shareLink = `${window.location.origin}/notebook/${notebookId}`;

  const handleInviteUser = () => {
    if (email && !sharedUsers.find(user => user.email === email)) {
      setSharedUsers(prev => [...prev, { email, permission }]);
      setEmail('');
      
      // In a real app, you would send an API request to invite the user
      console.log('Inviting user:', email, 'with permission:', permission);
    }
  };

  const copyShareLink = async () => {
    setCopyError(false);

    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareLink);
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2000);
        return;
      }

      // Fallback to older method
      const textArea = document.createElement('textarea');
      textArea.value = shareLink;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2000);
      } else {
        throw new Error('Copy command failed');
      }
    } catch (err) {
      console.error('Failed to copy link:', err);
      setCopyError(true);
      setTimeout(() => setCopyError(false), 3000);
    }
  };

  const removeUser = (emailToRemove: string) => {
    setSharedUsers(prev => prev.filter(user => user.email !== emailToRemove));
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Share "{notebookTitle}"
          </DialogTitle>
          <DialogDescription>
            Collaborate with others by sharing your notebook
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Sharing Level */}
          <div className="space-y-2">
            <Label>Who can access</Label>
            <Select value={sharing} onValueChange={(value: 'private' | 'link' | 'public') => setSharing(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="private">Private - Only you</SelectItem>
                <SelectItem value="link">Anyone with the link</SelectItem>
                <SelectItem value="public">Public - Anyone can find and view</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Share Link */}
          {(sharing === 'link' || sharing === 'public') && (
            <div className="space-y-2">
              <Label>Share link</Label>
              <div className="flex space-x-2">
                <Input
                  value={shareLink}
                  readOnly
                  className="text-sm"
                />
                <Button
                  size="sm"
                  onClick={copyShareLink}
                  className={
                    linkCopied
                      ? 'bg-green-600 hover:bg-green-700'
                      : copyError
                      ? 'bg-red-600 hover:bg-red-700'
                      : ''
                  }
                  title={copyError ? 'Copy failed - please copy manually' : linkCopied ? 'Copied!' : 'Copy link'}
                >
                  {linkCopied ? '✓' : copyError ? '✗' : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              {copyError ? (
                <p className="text-xs text-red-600">
                  Unable to copy automatically. Please select and copy the link manually.
                </p>
              ) : (
                <p className="text-xs text-gray-500">
                  Anyone with this link can {sharing === 'public' ? 'view' : 'access'} this notebook
                </p>
              )}
            </div>
          )}

          {/* Invite Users */}
          <div className="space-y-3">
            <Label>Invite people</Label>
            <div className="flex space-x-2">
              <Input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleInviteUser()}
              />
              <Select value={permission} onValueChange={setPermission}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="view">View</SelectItem>
                  <SelectItem value="edit">Edit</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleInviteUser} size="sm">
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Shared Users List */}
          {sharedUsers.length > 0 && (
            <div className="space-y-2">
              <Label>People with access</Label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {sharedUsers.map((user, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                        {user.email[0].toUpperCase()}
                      </div>
                      <span className="text-sm">{user.email}</span>
                      <Badge variant="secondary" className="text-xs">
                        {user.permission}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeUser(user.email)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info Alert */}
          <Alert>
            <LinkIcon className="h-4 w-4" />
            <AlertDescription className="text-xs">
              Sharing features are currently in demo mode. In a production environment, 
              these would send actual invitations and manage real-time collaboration.
            </AlertDescription>
          </Alert>
        </div>
      </DialogContent>
    </Dialog>
  );
}
