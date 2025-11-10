'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { getCurrentUser } from '../../../utils/auth';
import { createListing } from '../../../utils/listings';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
  created_at: string;
}

export default function CreateListingPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    type: 'workshop' as 'workshop' | 'course' | 'product',
    description: '',
    price: '',
    category: '',
    duration: '',
    max_students: '',
    location: '',
    is_online: false,
    image_url: '',
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      
      if (!user) {
        router.push('/');
        return;
      }

      if (user.role !== 'instructor' && user.role !== 'admin') {
        router.push('/');
        return;
      }

      if (user.role === 'instructor' && !user.approved) {
        router.push('/instructor');
        return;
      }

      setIsLoading(false);
    };
    loadUser();
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
    setError('');
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    try {
      setIsUploadingImage(true);
      setError('');

      // Convert to base64 for now (in production, upload to cloud storage like Supabase Storage)
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData(prev => ({ ...prev, image_url: base64String }));
        setImagePreview(base64String);
        setIsUploadingImage(false);
      };
      reader.onerror = () => {
        setError('Failed to read image file');
        setIsUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error handling image:', error);
      setError('Failed to process image');
      setIsUploadingImage(false);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, image_url: '' }));
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const result = await createListing({
        title: formData.title,
        type: formData.type,
        description: formData.description || undefined,
        price: parseFloat(formData.price) || 0,
        category: formData.category || undefined,
        duration: formData.duration || undefined,
        max_students: formData.max_students ? parseInt(formData.max_students) : undefined,
        location: formData.location || undefined,
        is_online: formData.is_online,
        image_url: formData.image_url || undefined,
      });

      if (result.success) {
        router.push('/instructor/listings');
      } else {
        setError(result.error || 'Failed to create listing');
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Error creating listing:', error);
      setError('Failed to create listing. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Create New Listing
        </h1>
        <p className="text-sm sm:text-base text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Add a new course, workshop, or product to your listings
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#E5E7EB] p-6 sm:p-8 space-y-6">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#FFE0E0] border-2 border-[#FF6B6B] rounded-lg p-4"
          >
            <p className="text-sm text-[#FF6B6B]" style={{ fontFamily: 'var(--font-nunito)' }}>
              {error}
            </p>
          </motion.div>
        )}

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
            placeholder="e.g., Beginner Watercolor Painting"
            style={{ fontFamily: 'var(--font-nunito)' }}
          />
        </div>

        {/* Type and Price */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              Type *
            </label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              <option value="workshop">Workshop</option>
              <option value="course">Course</option>
              <option value="product">Product</option>
            </select>
          </div>
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              Price (₱) *
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
              placeholder="0.00"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
            placeholder="Describe your listing..."
            style={{ fontFamily: 'var(--font-nunito)' }}
          />
        </div>

        {/* Category and Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              Category
            </label>
            <input
              type="text"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
              placeholder="e.g., Arts & Creativity"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>
          <div>
            <label htmlFor="duration" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              Duration
            </label>
            <input
              type="text"
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
              placeholder="e.g., 2 hours"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>
        </div>

        {/* Max Students and Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="max_students" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              Max Students
            </label>
            <input
              type="number"
              id="max_students"
              name="max_students"
              value={formData.max_students}
              onChange={handleChange}
              min="1"
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
              placeholder="Optional"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              Location
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent text-sm sm:text-base"
              placeholder="e.g., Manila, Philippines"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label htmlFor="image" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            Course Banner/Image
          </label>
          <div className="space-y-3">
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg border border-[#E5E7EB]"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                  aria-label="Remove image"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <label
                htmlFor="image"
                className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-[#E5E7EB] rounded-lg cursor-pointer hover:border-[#2EC4B6] transition-colors bg-[#F7F9FA]"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <svg className="w-10 h-10 mb-3 text-[#6B7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="mb-2 text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-[#9CA3AF]" style={{ fontFamily: 'var(--font-nunito)' }}>
                    PNG, JPG, GIF up to 5MB
                  </p>
                </div>
                <input
                  id="image"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={isUploadingImage}
                />
              </label>
            )}
            {isUploadingImage && (
              <div className="text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#2EC4B6] mx-auto mb-2"></div>
                <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                  Uploading image...
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Online Option */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_online"
            name="is_online"
            checked={formData.is_online}
            onChange={handleChange}
            className="w-4 h-4 text-[#2EC4B6] border-[#E5E7EB] rounded focus:ring-[#2EC4B6]"
          />
          <label htmlFor="is_online" className="ml-2 text-sm text-[#1F2A37]" style={{ fontFamily: 'var(--font-nunito)' }}>
            This is an online class/workshop
          </label>
        </div>

        {/* Submit Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-[#E5E7EB]">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            {isSubmitting ? 'Creating...' : 'Create Listing'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            disabled={isSubmitting}
            className="px-6 py-3 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all font-medium disabled:opacity-50 text-sm sm:text-base"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

