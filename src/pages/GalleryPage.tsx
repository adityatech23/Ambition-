import React, { useState } from 'react';
import { X } from 'lucide-react';
import { GalleryItem } from '../types';
import { SafeImage } from '../components/ui/SitePrimitives';

const GALLERY_CATEGORIES = [
  'All',
  'Institute Campus',
  'Classrooms',
  'Computer Laboratory',
  'CAD Training',
  'Practical Workshops',
  'Faculty',
  'Students',
  'Events',
  'Seminars',
  'Student Activities',
];

export function GalleryPage({ items }: { items: GalleryItem[] }) {
  const [category, setCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visible = items.filter(
    (item) => item.status === 'published' && (category === 'All' || item.category === category)
  );

  return (
    <div className="bg-white min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-xs font-semibold text-[#2563EB] mb-2">
            Campus, Laboratories &amp; Workshops
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#102A43] tracking-tight mb-3">
            Photo &amp; Media Gallery
          </h1>
          <p className="text-base text-slate-600 max-w-2xl">
            Illustrative laboratory and seminar visuals replaceable directly through the Admin CMS
            with verified campus photography.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#102A43] text-white'
                  : 'bg-[#F4F7FB] text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-10 text-center bg-[#F4F7FB]">
            <p className="text-sm text-slate-600">
              No media items uploaded under &ldquo;{category}&rdquo; yet. Staff can add campus
              photographs in the CMS Gallery module.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="text-left border border-slate-200 rounded-xl overflow-hidden bg-white hover:border-[#2563EB] transition-colors"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#2563EB] font-medium mb-1">{item.category}</p>
                  <h2 className="text-sm font-bold text-[#102A43]">{item.title}</h2>
                  {item.caption && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">{lightboxItem.category}</p>
                <h3 className="text-sm font-bold text-[#102A43]">{lightboxItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/10] bg-slate-900">
              <SafeImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="w-full h-full object-contain"
              />
            </div>
            {lightboxItem.caption && (
              <p className="px-5 py-3 text-sm text-slate-600">{lightboxItem.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
