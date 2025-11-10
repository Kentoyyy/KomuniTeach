'use client';

import { useState, useEffect, useCallback } from 'react';
import { Notification } from '../components/NotificationToast';
import { getCurrentUser } from '../utils/auth';
import { getBookings } from '../utils/bookings';
import { getMessages } from '../utils/messages';
import { getForumPosts } from '../utils/forum';

interface UseNotificationsOptions {
  enabled?: boolean;
  pollInterval?: number;
}

export function useNotifications(options: UseNotificationsOptions = {}) {
  const { enabled = true, pollInterval = 5000 } = options;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [lastBookingCheck, setLastBookingCheck] = useState<Date>(new Date());
  const [lastMessageCheck, setLastMessageCheck] = useState<Date>(new Date());
  const [lastForumCheck, setLastForumCheck] = useState<Date>(new Date());
  const [lastPostEngagement, setLastPostEngagement] = useState<Map<string, { likes: number; comments: number }>>(new Map());
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const loadUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
    };
    loadUser();
  }, []);

  const checkForNewBookings = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'instructor') return;

    try {
      const bookings = await getBookings({ instructorId: currentUser.id });
      const newBookings = bookings.filter(
        (booking) => new Date(booking.created_at) > lastBookingCheck
      );

      if (newBookings.length > 0) {
        newBookings.forEach((booking) => {
          const notification: Notification = {
            id: `booking-${booking.id}-${Date.now()}`,
            type: 'enrollment',
            title: 'New Enrollment! 🎉',
            message: `${booking.learner?.name || 'A student'} enrolled in "${booking.listing?.title || 'your course'}"`,
            timestamp: new Date(booking.created_at),
            link: `/instructor/bookings`,
          };
          setNotifications((prev) => {
            // Avoid duplicates
            if (prev.some(n => n.id === notification.id)) return prev;
            return [notification, ...prev.slice(0, 4)];
          });
        });
        setLastBookingCheck(new Date());
      }
    } catch (error) {
      console.error('Error checking for new bookings:', error);
    }
  }, [currentUser, lastBookingCheck]);

  const checkForNewMessages = useCallback(async () => {
    if (!currentUser) return;

    try {
      const messages = await getMessages();
      const newMessages = messages.filter(
        (msg: any) => 
          msg.receiver_id === currentUser.id && 
          !msg.read &&
          new Date(msg.created_at) > lastMessageCheck
      );

      if (newMessages.length > 0) {
        // Group by sender to avoid spam
        const senders = new Set(newMessages.map((msg: any) => msg.sender_id));
        senders.forEach((senderId) => {
          const message = newMessages.find((msg: any) => msg.sender_id === senderId);
          if (message) {
            const notification: Notification = {
              id: `message-${message.id}-${Date.now()}`,
              type: 'message',
              title: 'New Message 💬',
              message: `${message.sender?.name || 'Someone'} sent you a message${message.listing ? ` about "${message.listing.title}"` : ''}`,
              timestamp: new Date(message.created_at),
              link: currentUser.role === 'instructor' 
                ? `/instructor/messages?receiver=${senderId}${message.listing_id ? `&listing=${message.listing_id}` : ''}`
                : `/learner/messages?receiver=${senderId}${message.listing_id ? `&listing=${message.listing_id}` : ''}`,
            };
            setNotifications((prev) => {
              // Avoid duplicates based on sender and listing
              const key = `${message.sender_id}-${message.listing_id || 'general'}`;
              if (prev.some(n => n.id.includes(key))) return prev;
              return [notification, ...prev.slice(0, 4)];
            });
          }
        });
        setLastMessageCheck(new Date());
      }
    } catch (error) {
      console.error('Error checking for new messages:', error);
    }
  }, [currentUser, lastMessageCheck]);

  const checkForForumInteractions = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'instructor') return;

    try {
      // Get all posts by this instructor
      const allPosts = await getForumPosts();
      const instructorPosts = allPosts.filter((post: any) => post.instructor_id === currentUser.id);

      if (instructorPosts.length === 0) {
        return;
      }

      // Update engagement tracking and check for changes
      setLastPostEngagement((prev) => {
        const newMap = new Map(prev);
        const notificationsToAdd: Notification[] = [];

        instructorPosts.forEach((post: any) => {
          const postId = post.id;
          const currentEngagement = prev.get(postId);
          const newLikes = post.likes_count;
          const newComments = post.comments_count;

          // Check for new likes (only if we had previous engagement data)
          if (currentEngagement && newLikes > currentEngagement.likes) {
            const notification: Notification = {
              id: `forum-like-${postId}-${newLikes}-${Date.now()}`,
              type: 'info',
              title: 'New Like! ❤️',
              message: `Someone liked your post "${post.title}"`,
              timestamp: new Date(),
              link: `/#community-forum`,
            };
            notificationsToAdd.push(notification);
          }

          // Check for new comments (only if we had previous engagement data)
          if (currentEngagement && newComments > currentEngagement.comments) {
            const notification: Notification = {
              id: `forum-comment-${postId}-${newComments}-${Date.now()}`,
              type: 'info',
              title: 'New Comment! 💬',
              message: `Someone commented on your post "${post.title}"`,
              timestamp: new Date(),
              link: `/#community-forum`,
            };
            notificationsToAdd.push(notification);
          }

          // Update engagement tracking
          newMap.set(postId, { likes: newLikes, comments: newComments });
        });

        // Add notifications if any
        if (notificationsToAdd.length > 0) {
          setNotifications((prev) => {
            const existingIds = new Set(prev.map(n => n.id));
            const newNotifications = notificationsToAdd.filter(n => !existingIds.has(n.id));
            return [...newNotifications, ...prev].slice(0, 10);
          });
        }

        return newMap;
      });
    } catch (error) {
      console.error('Error checking for forum interactions:', error);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!enabled || !currentUser) return;

    // Initial check
    checkForNewBookings();
    checkForNewMessages();
    checkForForumInteractions();

    // Poll for updates
    const interval = setInterval(() => {
      checkForNewBookings();
      checkForNewMessages();
      checkForForumInteractions();
    }, pollInterval);

    return () => clearInterval(interval);
  }, [enabled, currentUser, pollInterval, checkForNewBookings, checkForNewMessages, checkForForumInteractions]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return {
    notifications,
    dismissNotification,
  };
}

