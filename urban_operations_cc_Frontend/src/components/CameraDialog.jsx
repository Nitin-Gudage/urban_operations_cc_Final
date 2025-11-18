import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import api from '@/api/axiosClient';
import apiEndpoints from '@/api/apiEndpoints';

export function CameraDialog({ open, onOpenChange, camera, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    status: 'offline',
    streamUrl: '',
  });

  useEffect(() => {
    if (camera) {
      setFormData({
        name: camera.name || '',
        location: camera.location?.address || camera.location || '',
        status: camera.status || 'offline',
        streamUrl: camera.streamUrl || '',
      });
    } else {
      setFormData({
        name: '',
        location: '',
        status: 'offline',
        streamUrl: '',
      });
    }
    setError('');
  }, [camera, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = {
      name: formData.name || `Camera ${camera?.id || Date.now()}`,
      status: formData.status || 'offline',
      streamUrl: formData.streamUrl || '',
      location: {
        lat: 0,
        lng: 0,
        address: formData.location || 'Unknown Location',
      },
      recordingEnabled: (formData.status || '').toLowerCase() === 'online',
    };

    try {
      if (camera) {
        const template =
          apiEndpoints.cameras?.updateCameraPATCH ||
          apiEndpoints.cameras?.getCameraByIDGET ||
          `${apiEndpoints.cameras?.getAllCamerasGET || '/api/cameras'}/1`;
        const url = template.replace('/1', `/${camera.id}`);
        await api.patch(url, payload);
        api.invalidateCache('/api/cameras');
      } else {
        const baseUrl =
          apiEndpoints.cameras?.createCameraPOST ||
          apiEndpoints.cameras?.getAllCamerasGET ||
          '/api/cameras';
        await api.post(baseUrl, payload);
        api.invalidateCache('/api/cameras');
      }
      onSuccess?.();
      onOpenChange(false);
    } catch (err) {
      setError(err.message || 'Failed to save camera');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{camera ? 'Edit Camera' : 'Create New Camera'}</DialogTitle>
          <DialogDescription>
            {camera ? 'Update camera details' : 'Add a new camera to the system'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Camera Name</Label>
              <Input
                id="name"
                placeholder="Enter camera name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="Enter camera location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="offline">Offline</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="streamUrl">Stream URL</Label>
              <Input
                id="streamUrl"
                placeholder="Enter stream URL (optional)"
                value={formData.streamUrl}
                onChange={(e) => setFormData({ ...formData, streamUrl: e.target.value })}
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : camera ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

