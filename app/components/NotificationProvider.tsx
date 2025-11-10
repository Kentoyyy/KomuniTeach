'use client';

import { useEffect } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import NotificationToast from './NotificationToast';

export default function NotificationProvider() {
  const { notifications, dismissNotification } = useNotifications({
    enabled: true,
    pollInterval: 5000, // Check every 5 seconds
  });

  return <NotificationToast notifications={notifications} onDismiss={dismissNotification} />;
}



