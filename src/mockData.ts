import { Track, VideoItem, CallLog, MessageThread } from './types';

export const MOCK_TRACKS: Track[] = [
  // Spotify
  {
    id: 's1',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 200,
    artworkUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=150&auto=format&fit=crop&q=60',
    source: 'spotify',
  },
  {
    id: 's2',
    title: 'Starboy',
    artist: 'The Weeknd ft. Daft Punk',
    album: 'Starboy',
    duration: 230,
    artworkUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&auto=format&fit=crop&q=60',
    source: 'spotify',
  },
  {
    id: 's3',
    title: 'Nightcall',
    artist: 'Kavinsky',
    album: 'Outrun',
    duration: 258,
    artworkUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop&q=60',
    source: 'spotify',
  },
  // YouTube Music
  {
    id: 'y1',
    title: 'Levin Horizon Cruising',
    artist: 'Synthwave Cruiser',
    album: 'Levin Beats Vol. 1',
    duration: 312,
    artworkUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=150&auto=format&fit=crop&q=60',
    source: 'ytmusic',
  },
  {
    id: 'y2',
    title: 'High Speed Neon',
    artist: 'Retrowave Rider',
    album: 'Future Carlife',
    duration: 185,
    artworkUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150&auto=format&fit=crop&q=60',
    source: 'ytmusic',
  },
  // Device Music
  {
    id: 'd1',
    title: 'Toyota Drive Classic',
    artist: 'Levin Acoustic Trio',
    album: 'Local Live Sync',
    duration: 245,
    artworkUrl: 'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=150&auto=format&fit=crop&q=60',
    source: 'device',
  },
  {
    id: 'd2',
    title: 'Baidu Connection Beats',
    artist: 'Carlife Project',
    album: 'Device Files',
    duration: 198,
    artworkUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=150&auto=format&fit=crop&q=60',
    source: 'device',
  }
];

export const MOCK_VIDEOS: VideoItem[] = [
  {
    id: 'v1',
    title: '2026 Toyota Levin Review: Modern Levin Design and Driving Feel!',
    channel: 'Levin World',
    views: '124K views',
    duration: '14:22',
    thumbnailUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&auto=format&fit=crop&q=60',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // default test video
  },
  {
    id: 'v2',
    title: 'Toyota Baidu CarLife+ Hack: How to configure Android phone casting perfectly',
    channel: 'CarTech Hacks',
    views: '89K views',
    duration: '8:45',
    thumbnailUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&auto=format&fit=crop&q=60',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
  },
  {
    id: 'v3',
    title: 'Smooth driving music compilation - LoFi beats for long highway trips',
    channel: 'Chill Beats Studio',
    views: '1.2M views',
    duration: '1:20:00',
    thumbnailUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&auto=format&fit=crop&q=60',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
  },
  {
    id: 'v4',
    title: 'Levin Hybrid Sport Acceleration & Steering Test 0-100 km/h',
    channel: 'Petrolhead Levin',
    views: '34K views',
    duration: '5:10',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=400&auto=format&fit=crop&q=60',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
  }
];

export const MOCK_CALL_LOGS: CallLog[] = [
  {
    id: 'c1',
    name: 'Wife ❤️',
    phone: '+1 (555) 987-6543',
    type: 'incoming',
    timestamp: '10:42 AM',
  },
  {
    id: 'c2',
    name: 'Toyota Levin Service Center',
    phone: '+1 (800) Toyota6',
    type: 'outgoing',
    timestamp: 'Yesterday',
  },
  {
    id: 'c3',
    name: 'Boss',
    phone: '+1 (555) 123-4567',
    type: 'missed',
    timestamp: 'Yesterday',
  },
  {
    id: 'c4',
    name: 'Dad',
    phone: '+1 (555) 345-6789',
    type: 'outgoing',
    timestamp: '2 days ago',
  }
];

export const MOCK_MESSAGE_THREADS: MessageThread[] = [
  {
    id: 't1',
    contactName: 'Wife ❤️',
    phone: '+1 (555) 987-6543',
    unread: true,
    chats: [
      { text: 'Hey, did you start driving home?', sender: 'them', time: '10:15 AM' },
      { text: 'Yes, just connecting the Levin Carlife screen now', sender: 'me', time: '10:16 AM' },
      { text: 'Great! Please grab some oranges on the way. Check your notifications!', sender: 'them', time: '10:17 AM' }
    ]
  },
  {
    id: 't2',
    contactName: 'Boss',
    phone: '+1 (555) 123-4567',
    unread: false,
    chats: [
      { text: 'Are the Levin quarterly charts ready?', sender: 'them', time: 'Yesterday' },
      { text: 'Yes, finalized. I will review them from my cabin', sender: 'me', time: 'Yesterday' }
    ]
  },
  {
    id: 't3',
    contactName: 'Toyota Levin Service Center',
    phone: '+1 (800) Toyota6',
    unread: false,
    chats: [
      { text: 'Your Toyota Levin hybrid battery health check is scheduled for tomorrow at 10 AM.', sender: 'them', time: '2 days ago' },
      { text: 'Confirm schedule. Thank you!', sender: 'me', time: '2 days ago' }
    ]
  }
];

export const SUGGESTED_DESTINATIONS = [
  { name: 'Home 🎉', address: '128 Residential Blvd, SF' },
  { name: 'Office 🏢', address: 'Toyota Corporate Headquarters, CA' },
  { name: 'Service Center 🔧', address: 'Toyota Lexus Dealership, Bay Area' },
  { name: 'Central Park 🌲', address: 'Central Park Dr, New York, NY' },
  { name: 'Supermarket 🛒', address: 'Whole Foods Market, Marina Dist' }
];
