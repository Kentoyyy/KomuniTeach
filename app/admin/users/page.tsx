'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getUsers, approveInstructor, rejectInstructor } from '../../utils/auth';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
  created_at: string;
  updated_at?: string;
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<'all' | 'instructors' | 'learners' | 'pending'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Load users using auth utility
    const loadUsers = async () => {
      const storedUsers = await getUsers();
      setUsers(storedUsers);
    };
    loadUsers();
  }, []);

  const handleApprove = async (userId: string) => {
    const result = await approveInstructor(userId);
    if (result.success) {
      const updatedUsers = await getUsers();
      setUsers(updatedUsers);
    }
  };

  const handleReject = async (userId: string) => {
    const result = await rejectInstructor(userId);
    if (result.success) {
      const updatedUsers = await getUsers();
      setUsers(updatedUsers);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesFilter = 
      filter === 'all' ||
      (filter === 'instructors' && user.role === 'instructor') ||
      (filter === 'learners' && user.role === 'learner') ||
      (filter === 'pending' && user.role === 'instructor' && !user.approved);
    
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const pendingInstructors = users.filter(u => u.role === 'instructor' && !u.approved);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          User Management
        </h1>
        <p className="text-sm sm:text-base text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Manage all users, approve instructors, and moderate accounts
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 min-w-0">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[
              { value: 'all', label: 'All Users' },
              { value: 'instructors', label: 'Instructors' },
              { value: 'learners', label: 'Learners' },
              { value: 'pending', label: `Pending (${pendingInstructors.length})` },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value as typeof filter)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  filter === option.value
                    ? 'bg-gradient-to-r from-[#FF6B6B] to-[#FF8E8E] text-white'
                    : 'bg-[#F7F9FA] text-[#6B7280] hover:bg-[#E5E7EB]'
                }`}
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table */}
      {filteredUsers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-8 sm:p-12 text-center"
        >
          <svg className="w-16 h-16 sm:w-20 sm:h-20 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <h3 className="text-lg sm:text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            No users found
          </h3>
          <p className="text-sm sm:text-base text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            {searchTerm ? 'Try adjusting your search terms' : 'Users will appear here once they register'}
          </p>
        </motion.div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="bg-[#F7F9FA] border-b border-[#E5E7EB]">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider" style={{ fontFamily: 'var(--font-outfit)' }}>
                    User
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider hidden sm:table-cell" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Role
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Status
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider hidden md:table-cell" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Joined
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filteredUsers.map((user, index) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-[#F7F9FA]"
                  >
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white font-semibold text-xs sm:text-sm flex-shrink-0 ${
                          user.role === 'instructor' 
                            ? 'bg-gradient-to-br from-[#FF6B6B] to-[#FF8E8E]' 
                            : 'bg-gradient-to-br from-[#2EC4B6] to-[#26A69A]'
                        }`}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3 sm:ml-4 min-w-0">
                          <div className="text-sm font-medium text-[#1F2A37] truncate" style={{ fontFamily: 'var(--font-outfit)' }}>
                            {user.name}
                          </div>
                          <div className="text-xs sm:text-sm text-[#6B7280] truncate" style={{ fontFamily: 'var(--font-nunito)' }}>
                            {user.email}
                          </div>
                          <div className="sm:hidden mt-1">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              user.role === 'instructor'
                                ? 'bg-[#FFE0E0] text-[#FF6B6B]'
                                : 'bg-[#B2EBF2] text-[#2EC4B6]'
                            }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                              {user.role === 'instructor' ? '🧑‍🏫 Instructor' : '👩‍🎓 Learner'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                      <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
                        user.role === 'instructor'
                          ? 'bg-[#FFE0E0] text-[#FF6B6B]'
                          : 'bg-[#B2EBF2] text-[#2EC4B6]'
                      }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                        {user.role === 'instructor' ? '🧑‍🏫 Instructor' : '👩‍🎓 Learner'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      {user.role === 'instructor' ? (
                        <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
                          user.approved
                            ? 'bg-[#B2EBF2] text-[#2EC4B6]'
                            : 'bg-[#FFE0E0] text-[#FF6B6B]'
                        }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                          {user.approved ? '✓ Approved' : '⏳ Pending'}
                        </span>
                      ) : (
                        <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-medium bg-[#B2EBF2] text-[#2EC4B6]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          ✓ Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-[#6B7280] hidden md:table-cell" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      {user.role === 'instructor' && !user.approved && (
                        <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
                          <button
                            onClick={() => handleApprove(user.id)}
                            className="px-2 sm:px-3 py-1 sm:py-1.5 bg-[#2EC4B6] text-white rounded-lg hover:bg-[#26A69A] transition-colors text-xs sm:text-sm font-medium disabled:opacity-50 whitespace-nowrap"
                            style={{ fontFamily: 'var(--font-nunito)' }}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(user.id)}
                            className="px-2 sm:px-3 py-1 sm:py-1.5 bg-[#FF6B6B] text-white rounded-lg hover:bg-[#FF8E8E] transition-colors text-xs sm:text-sm font-medium disabled:opacity-50 whitespace-nowrap"
                            style={{ fontFamily: 'var(--font-nunito)' }}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      {user.role === 'instructor' && user.approved && (
                        <span className="text-xs sm:text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          Approved
                        </span>
                      )}
                      {user.role === 'learner' && (
                        <span className="text-xs sm:text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          —
                        </span>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

