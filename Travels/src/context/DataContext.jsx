import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { TRIPS as initialTrips } from '../data/tripsData';
import { DESTINATIONS as initialDestinations } from '../data/destinationsData';
import {
  ACTIVITIES as initialActivities,
  REVIEWS as initialReviews,
  BLOG_POSTS as initialBlogPosts,
  FAQS as initialFaqs,
} from '../data/activitiesData';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [trips, setTrips] = useState(initialTrips);
  const [destinations, setDestinations] = useState(initialDestinations);
  const [activities, setActivities] = useState(initialActivities);
  const [reviews, setReviews] = useState(initialReviews);
  const [blogPosts, setBlogPosts] = useState(initialBlogPosts);
  const [faqs, setFaqs] = useState(initialFaqs);
  const [companyMenu, setCompanyMenu] = useState([]);
  const [siteContent, setSiteContent] = useState({
    hero_content: {
      badge: 'Government Licensed • Sherpa Led • 100% Guaranteed Departures',
      title: 'Your Gateway to the Himalayas',
      subtitle:
        'With years of experience, we craft unforgettable treks, tours and journeys that connect you directly to the heart of the Himalayas.',
      image:
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2000&q=85',
      images: [
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2000&q=85',
        'https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?auto=format&fit=crop&w=2000&q=85',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=85',
      ],
    },
    company_stats: {
      experienceYears: '18+',
      successRate: '99.4%',
      trekkersGuided: '12,500+',
      averageRating: '4.98',
    },
    company_info: {
      heroBadge: 'Our story', heroBadgeNp: 'हाम्रो कथा',
      heroTitle: 'About Swagat', heroTitleNp: 'स्वागतमको बारेमा',
      heroTitleAccent: 'Holidays & Travels', heroTitleAccentNp: 'होलिडेज एण्ड ट्राभल्स',
      heroDescription: 'Locally owned Himalayan journeys led by people who call Nepal home.',
      heroDescriptionNp: 'नेपाललाई आफ्नो घर भन्ने स्थानीय टोलीद्वारा सञ्चालित हिमाली यात्राहरू।',
      heroImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1600&q=80',
      storyBadge: 'Our story', storyBadgeNp: 'हाम्रो कथा',
      storyTitle: 'A local team with a deep love for the Himalayas', storyTitleNp: 'हिमाललाई माया गर्ने स्थानीय टोली',
      storyParagraph1: 'Swagat Holidays & Travels is a Nepal-based travel company creating thoughtful, safe, and memorable journeys across the Himalayas.',
      storyParagraph1Np: 'स्वागत होलिडेज एण्ड ट्राभल्स नेपालमा आधारित यात्रा कम्पनी हो जसले हिमालभरि सुरक्षित र सम्झनलायक यात्राहरू बनाउँछ।',
      storyParagraph2: 'Our local guides bring personal knowledge, care for mountain communities, and practical support to every trip.',
      storyParagraph2Np: 'हाम्रा स्थानीय गाइडहरूले प्रत्येक यात्रामा व्यक्तिगत अनुभव, पहाडी समुदायप्रतिको सम्मान र व्यावहारिक सहयोग ल्याउँछन्।',
      stat1Value: '18+', stat1Label: 'Years of experience', stat2Value: '12,500+', stat2Label: 'Travelers guided',
      image1: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80',
      image2: 'https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?auto=format&fit=crop&w=600&q=80',
      pillarsTitle: 'Why travel with us', pillarsTitleNp: 'हामीसँग किन यात्रा गर्ने',
      pillars: [
        { title: 'Local expertise', desc: 'Experienced Nepal based guides who know the trails and communities.', titleNp: 'स्थानीय अनुभव', descNp: 'बाटो र समुदाय चिनेका अनुभवी नेपाली गाइडहरू।' },
        { title: 'Safety first', desc: 'Thoughtful planning and support throughout your journey.', titleNp: 'सुरक्षा पहिलो', descNp: 'यात्राभरि सावधानीपूर्वक योजना र सहयोग।' },
        { title: 'Personal care', desc: 'Trips shaped around your interests, pace, and comfort.', titleNp: 'व्यक्तिगत हेरचाह', descNp: 'तपाईंको रुचि, गति र सहजताअनुसारको यात्रा।' },
        { title: 'Community minded', desc: 'We value the people and places that make Nepal special.', titleNp: 'समुदायप्रति जिम्मेवार', descNp: 'नेपाललाई विशेष बनाउने मानिस र स्थानको सम्मान।' },
      ],
      accreditationTitle: 'Licensed and trusted in Nepal', accreditationTitleNp: 'नेपालमा दर्ता र विश्वसनीय',
      accreditationDescription: 'We work with recognized tourism organizations and follow responsible travel practices.', accreditationDescriptionNp: 'हामी मान्यता प्राप्त पर्यटन संस्थासँग काम गर्छौं र जिम्मेवार यात्रा अभ्यास गर्छौं।',
      accreditations: ['Government Licensed', 'TAAN Member', 'NTB Registered', 'Local Sherpa Guides'],
      accreditationsNp: ['सरकारबाट इजाजतप्राप्त', 'TAAN सदस्य', 'NTB दर्ता', 'स्थानीय शेर्पा गाइड'],
    },
    contact_info: {
      phone: '+977-1-4700000',
      mobile: '+977-9851000000',
      email: 'hello@swagattravels.com',
      address: 'Amrit Marg, Thamel, Kathmandu 44600, Nepal',
      whatsapp: '+9779851000000',
      googleMapUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.240403164478!2d85.30904037546738!3d27.70986277617997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb18fcb1555555%3A0x6b13b63b21625d97!2sThamel%2C%20Kathmandu%2044600!5e0!3m2!1sen!2snp!4v1700000000000!5m2!1sen!2snp',
      workingHours: 'Sunday – Friday: 08:30 AM – 06:30 PM (NPT)',
      emergencySupport: '24/7 On-Tour & Mountain SOS Support',
    },
    testimonials_section: {
      title: 'What Our Travelers Say',
      subtitle:
        'Real feedback from travelers, first-time explorers, and families who walked the high Himalayas with Swagat Holidays & Travels.',
      ratingBadge: '5.0 / 5.0',
      rankText: 'Ranked #1 on TripAdvisor & Google Reviews',
    },
  });
  const [loading, setLoading] = useState(true);

  // Fetch all dynamic data from backend API
  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      const [tripsRes, destsRes, actsRes, reviewsRes, blogsRes, faqsRes, contentRes, companyMenuRes] =
        await Promise.allSettled([
          api.getTrips(),
          api.getDestinations(),
          api.getActivities(),
          api.getReviews(),
          api.getBlogs(),
          api.getFaqs(),
          api.getContent(),
          api.getCompanyMenu(),
        ]);

      if (tripsRes.status === 'fulfilled' && tripsRes.value?.data?.length > 0) {
        setTrips(tripsRes.value.data);
      }
      if (destsRes.status === 'fulfilled' && destsRes.value?.data?.length > 0) {
        setDestinations(destsRes.value.data);
      }
      if (actsRes.status === 'fulfilled' && actsRes.value?.data?.length > 0) {
        setActivities(actsRes.value.data);
      }
      if (reviewsRes.status === 'fulfilled' && reviewsRes.value?.data?.length > 0) {
        setReviews(reviewsRes.value.data);
      }
      if (blogsRes.status === 'fulfilled' && blogsRes.value?.data?.length > 0) {
        setBlogPosts(blogsRes.value.data);
      }
      if (faqsRes.status === 'fulfilled' && faqsRes.value?.data?.length > 0) {
        setFaqs(faqsRes.value.data);
      }
      if (contentRes.status === 'fulfilled' && contentRes.value?.data) {
        setSiteContent((prev) => {
          const incoming = contentRes.value.data;
          const incomingHero = incoming.hero_content || {};
          const priorHero = prev.hero_content || {};
          const images = Array.isArray(incomingHero.images) && incomingHero.images.length >= 3
            ? incomingHero.images
            : [incomingHero.image || priorHero.image, ...(priorHero.images || []).slice(1, 3)];
          return { ...prev, ...incoming, hero_content: { ...priorHero, ...incomingHero, images } };
        });
      }
      if (companyMenuRes.status === 'fulfilled' && companyMenuRes.value?.success) {
        setCompanyMenu(companyMenuRes.value.data || []);
      }
    } catch (err) {
      console.warn('Backend API sync notice: Using cached/initial data.', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Helper mutations to update local state immediately and keep synced
  const reloadData = fetchAllData;

  const updateSiteContentLocally = (key, data) => {
    setSiteContent((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || {}), ...data },
    }));
  };

  return (
    <DataContext.Provider
      value={{
        trips,
        setTrips,
        destinations,
        setDestinations,
        activities,
        setActivities,
        reviews,
        setReviews,
        blogPosts,
        setBlogPosts,
        faqs,
        setFaqs,
        companyMenu,
        setCompanyMenu,
        setCompanyMenu,
        siteContent,
        updateSiteContentLocally,
        reloadData,
        loading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
