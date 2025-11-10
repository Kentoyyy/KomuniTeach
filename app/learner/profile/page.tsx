'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCurrentUser, updateProfile, changePassword } from '../../utils/auth';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
  created_at: string;
}

export default function ProfileSettingsPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    location: '',
    interests: [] as string[],
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    const loadUser = async () => {
      const user = await getCurrentUser();
      if (user) {
        setCurrentUser(user);
        setFormData({
          name: user.name,
          email: user.email,
          location: '',
          interests: [],
        });
      }
      setIsLoading(false);
    };
    loadUser();
  }, []);

  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setIsUpdatingProfile(true);

    try {
      const result = await updateProfile({
        name: formData.name,
        location: formData.location,
      });

      if (result.success && result.user) {
        setCurrentUser(result.user);
        setProfileSuccess('Profile updated successfully!');
        setIsEditing(false);
        setTimeout(() => setProfileSuccess(''), 3000);
      } else {
        setProfileError(result.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setProfileError('Failed to update profile. Please try again.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }

    setIsChangingPassword(true);

    try {
      const result = await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      if (result.success) {
        setPasswordSuccess('Password changed successfully!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setTimeout(() => setPasswordSuccess(''), 3000);
      } else {
        setPasswordError(result.error || 'Failed to change password');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      setPasswordError('Failed to change password. Please try again.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Profile Settings
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Manage your personal information and account settings.
        </p>
      </motion.div>

      {/* Profile Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
            Personal Information
          </h2>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-md transition-all text-sm font-medium"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Edit Profile
            </button>
          )}
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          {profileError && (
            <div className="bg-[#FFE0E0] border border-[#FF6B6B] text-[#FF6B6B] px-4 py-3 rounded-lg text-sm" style={{ fontFamily: 'var(--font-nunito)' }}>
              {profileError}
            </div>
          )}
          {profileSuccess && (
            <div className="bg-[#B2EBF2] border border-[#2EC4B6] text-[#2EC4B6] px-4 py-3 rounded-lg text-sm" style={{ fontFamily: 'var(--font-nunito)' }}>
              {profileSuccess}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
              Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={!isEditing || isUpdatingProfile}
              required
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent outline-none transition-all disabled:bg-[#F7F9FA] disabled:cursor-not-allowed"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              disabled
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg bg-[#F7F9FA] cursor-not-allowed"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
            <p className="text-xs text-[#6B7280] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
              Email cannot be changed
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
              Location (Optional)
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              disabled={!isEditing}
              placeholder="e.g., Manila, Philippines"
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent outline-none transition-all disabled:bg-[#F7F9FA] disabled:cursor-not-allowed"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>

          {isEditing && (
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="px-6 py-2 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-md transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                {isUpdatingProfile ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setProfileError('');
                  setProfileSuccess('');
                  if (currentUser) {
                    setFormData({
                      name: currentUser.name,
                      email: currentUser.email,
                      location: '',
                      interests: [],
                    });
                  }
                }}
                disabled={isUpdatingProfile}
                className="px-6 py-2 bg-white border border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:bg-[#F7F9FA] transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </motion.div>

      {/* Change Password */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-6"
      >
        <h2 className="text-xl font-semibold text-[#1F2A37] mb-6" style={{ fontFamily: 'var(--font-outfit)' }}>
          Change Password
        </h2>

        <form onSubmit={handleChangePassword} className="space-y-4">
          {passwordError && (
            <div className="bg-[#FFE0E0] border border-[#FF6B6B] text-[#FF6B6B] px-4 py-3 rounded-lg text-sm" style={{ fontFamily: 'var(--font-nunito)' }}>
              {passwordError}
            </div>
          )}
          {passwordSuccess && (
            <div className="bg-[#B2EBF2] border border-[#2EC4B6] text-[#2EC4B6] px-4 py-3 rounded-lg text-sm" style={{ fontFamily: 'var(--font-nunito)' }}>
              {passwordSuccess}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
              Current Password
            </label>
            <input
              type="password"
              value={passwordData.currentPassword}
              onChange={(e) => {
                setPasswordData({ ...passwordData, currentPassword: e.target.value });
                setPasswordError('');
              }}
              required
              disabled={isChangingPassword}
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent outline-none transition-all disabled:bg-[#F7F9FA] disabled:cursor-not-allowed"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
              New Password
            </label>
            <input
              type="password"
              value={passwordData.newPassword}
              onChange={(e) => {
                setPasswordData({ ...passwordData, newPassword: e.target.value });
                setPasswordError('');
              }}
              required
              minLength={6}
              disabled={isChangingPassword}
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent outline-none transition-all disabled:bg-[#F7F9FA] disabled:cursor-not-allowed"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
              Confirm New Password
            </label>
            <input
              type="password"
              value={passwordData.confirmPassword}
              onChange={(e) => {
                setPasswordData({ ...passwordData, confirmPassword: e.target.value });
                setPasswordError('');
              }}
              required
              minLength={6}
              disabled={isChangingPassword}
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent outline-none transition-all disabled:bg-[#F7F9FA] disabled:cursor-not-allowed"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>

          <button
            type="submit"
            disabled={isChangingPassword}
            className="px-6 py-2 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-md transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            {isChangingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </motion.div>

      {/* Account Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-6"
      >
        <h2 className="text-xl font-semibold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
          Account Actions
        </h2>
        <div className="space-y-3">
          <button className="w-full px-4 py-2 bg-[#FFE0E0] border border-[#FF6B6B] text-[#FF6B6B] rounded-lg hover:bg-[#FFCDD2] transition-all text-sm font-medium text-left" style={{ fontFamily: 'var(--font-nunito)' }}>
            Delete Account
          </button>
          <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

