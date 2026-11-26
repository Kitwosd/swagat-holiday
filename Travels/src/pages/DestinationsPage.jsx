import React from 'react';
import { Link } from 'react-router-dom';
import { DESTINATIONS } from '../data/destinationsData';
import { useData } from '../context/DataContext';
import NepalInteractiveMap from '../components/NepalInteractiveMap';
import { ArrowRight } from 'lucide-react';

export default function DestinationsPage({ onOpenPlanTrip }) {
  const { destinations } = useData();

  // Use dynamic destinations from backend/DataContext, fallback to static list
  const baseDestinations = destinations && destinations.length > 0 ? destinations : DESTINATIONS;

  const extraDestinations = [
    {
      id: 'chitwan',
      slug: 'chitwan-region',
      name: 'Chitwan National Park',
      title: 'Subtropical Jungle & Wildlife',
      tag: 'UNESCO Wildlife Sanctuary',
      elevation: '415 m',
      tripsCount: 4,
      image: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1000&q=80',
      description: 'Nepal’s premier safari destination. Dense sal forests, Rapti River wetlands, single-horned rhinoceros, Royal Bengal tigers, and Tharu indigenous heritage.',
      popularTreks: ['Chitwan Jungle Safari (3 Days)', 'Kathmandu to Chitwan Overland'],
      highlights: ['Jeep Safaris', 'Rapti Canoe', 'Elephant Breeding Center', 'Tharu Stick Dance']
    },
    {
      id: 'kathmandu',
      slug: 'kathmandu-valley',
      name: 'Kathmandu Valley',
      title: 'Living Heritage & Ancient Shrines',
      tag: '7 UNESCO World Heritage Sites',
      elevation: '1,400 m',
      tripsCount: 8,
      image: 'https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?auto=format&fit=crop&w=1000&q=80',
      description: 'The ancient cradle of Newari architecture, sacred golden stupas at Swayambhunath and Boudhanath, Hindu cremations at Pashupatinath, and historic Durbar Squares.',
      popularTreks: ['Kathmandu Valley Heritage Tour (1 Day)', 'Nagarkot Sunrise Excursion'],
      highlights: ['Swayambhunath', 'Boudhanath Stupa', 'Patan Durbar Square', 'Bhaktapur Medieval City']
    }
  ];

  // Merge so base destinations come first, and extra items are added if not already present
  const allDestinations = [
    ...baseDestinations,
    ...extraDestinations.filter((extra) => !baseDestinations.some((b) => b.id === extra.id || b.slug === extra.slug))
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Interactive Map of Nepal */}
      <NepalInteractiveMap />

      {/* Destinations Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allDestinations.map((dest) => (
            <div
              key={dest.id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Photo with Overlay */}
                <div className="relative h-60 overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="bg-brand-gold text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                      {dest.tag}
                    </span>
                    <span className="bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-md">
                      {dest.elevation}
                    </span>
                  </div>

                  {/* Bottom Image Title */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-xl font-bold leading-tight group-hover:text-amber-200 transition">
                      {dest.name}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">{dest.title}</p>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {dest.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider block mb-2">
                      Key Highlights:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {dest.highlights.map((h, hIdx) => (
                        <span
                          key={hIdx}
                          className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md font-medium"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Link */}
              <div className="p-6 pt-0">
                <Link
                  to={dest.id === 'chitwan' ? '/tours' : `/region/${dest.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold text-xs py-3 px-4 rounded-xl shadow transition"
                >
                  <span>Explore {dest.name} Packages</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
