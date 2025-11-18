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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import api from '@/api/axiosClient';
import apiEndpoints from '@/api/apiEndpoints';

export function AlertDialog({ open, onOpenChange, alert, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    priority: 'medium',
  });

  useEffect(() => {
    if (alert) {
      setFormData({
        title: alert.title || '',
        message: alert.message || '',
        priority: alert.priority || 'medium',
      });
    } else {
      setFormData({
        title: '',
        message: '',
        priority: 'medium',
      });
    }
    setError('');
  }, [alert, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = {
      title: formData.title || 'Alert',
      description: formData.message || '',
      status: 'active',
      severity: formData.priority || 'medium',
      type: 'infrastructure',
      location: {
        lat: 0,
        lng: 0,
        address: 'Control Center'
      },
      assignedTo: 'Operations Team',
      tags: []
    };

    try {
      if (alert) {
        const template =
          apiEndpoints.incidents?.updateIncidentPATCH ||
          apiEndpoints.incidents?.getIncidentByIDGET ||
          `${apiEndpoints.incidents?.getAllIncidentsGET || '/api/incidents'}/1`;
        const url = template.replace('/1', `/${alert.id}`);
        await api.patch(url, payload);
        api.invalidateCache('/api/incidents');
        api.invalidateCache('/api/stats/dashboard');
        api.invalidateCache('/api/analytics');
      } else {
        const baseUrl =
          apiEndpoints.incidents?.createIncidentPOST ||
          apiEndpoints.incidents?.getAllIncidentsGET ||
          '/api/incidents';
        await api.post(baseUrl, payload);
        api.invalidateCache('/api/incidents');
        api.invalidateCache('/api/stats/dashboard');
        api.invalidateCache('/api/analytics');
      }
      onSuccess?.();
      onOpenChange(false);
    } catch (err) {
      setError(err.message || 'Failed to save alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{alert ? 'Edit Alert' : 'Create New Alert'}</DialogTitle>
          <DialogDescription>
            {alert ? 'Update alert details' : 'Add a new alert to the system'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Enter alert title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Enter alert message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : alert ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

