import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AppShell } from '@/components/AppShell';
import { IncidentDetail as IncidentDetailComponent } from '@/components/IncidentDetail';
import { CityMap } from '@/components/CityMap';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import api from '@/api/axiosClient';
import apiEndpoints from '@/api/apiEndpoints';

export default function IncidentDetail() {
  const params = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin';
  const isOperator = user?.role === 'operator';
  const canModifyStatus = isAdmin || isOperator;
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadIncident(params.id);
    }
  }, [params.id]);

  const normalizeIncident = (data) => {
    if (!data) return null;
    return {
      id: String(data.id),
      title: data.title || data.description || 'Untitled Incident',
      description: data.description || '',
      status: (data.status || 'active').toLowerCase(),
      severity: (data.severity || 'medium').toLowerCase(),
      type: (data.type || 'infrastructure').toLowerCase(),
      location:
        data.location || {
          lat: 0,
          lng: 0,
          address: 'Unknown Location'
        },
      reportedAt: data.reportedAt || new Date().toISOString(),
      resolvedAt: data.resolvedAt || null,
      assignedTo: data.assignedTo || null,
      tags: data.tags || []
    };
  };

  const loadIncident = async (id) => {
    try {
      const template =
        apiEndpoints.incidents?.getIncidentByIDGET ||
        `${apiEndpoints.incidents?.getAllIncidentsGET || '/api/incidents'}/1`;
      const url = template.replace('/1', `/${id}`);
      const res = await api.get(url);
      const payload = res.data?.data || res.data;
      setIncident(normalizeIncident(payload));
    } catch (error) {
      console.error('Error loading incident:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!incident) return;

    try {
      const updates = { status: newStatus };
      if (newStatus === 'resolved') {
        updates.resolvedAt = new Date().toISOString();
      }

      const template =
        apiEndpoints.incidents?.updateIncidentPATCH ||
        apiEndpoints.incidents?.getIncidentByIDGET ||
        `${apiEndpoints.incidents?.getAllIncidentsGET || '/api/incidents'}/1`;
      const url = template.replace('/1', `/${incident.id}`);
      const res = await api.patch(url, updates);
      const payload = res.data?.data || res.data;
      const updated = normalizeIncident(payload);
      if (updated) {
        setIncident(updated);
      }
    } catch (error) {
      console.error('Error updating incident:', error);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading incident...</p>
        </div>
      </AppShell>
    );
  }

  if (!incident) {
    return (
      <AppShell>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Incident not found</p>
          <Button className="mt-4" onClick={() => navigate('/incidents')}>
            Back to Incidents
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate('/incidents')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Incidents
        </Button>

        <IncidentDetailComponent
          incident={incident}
          onStatusChange={canModifyStatus ? handleStatusChange : undefined}
          onAssign={canModifyStatus ? () => console.log('Assign incident') : undefined}
          canModify={canModifyStatus}
        />

        {incident.location && (
          <CityMap
            markers={[
              {
                id: incident.id,
                position: [incident.location.lat || 0, incident.location.lng || 0],
                title: incident.title,
                description: incident.description,
                type: incident.type,
                status: incident.severity,
              },
            ]}
            center={[incident.location.lat || 0, incident.location.lng || 0]}
            zoom={15}
          />
        )}
      </div>
    </AppShell>
  );
}

