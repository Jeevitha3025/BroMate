import { http, HttpResponse } from 'msw';

// ---- In-memory data (mutable so demo interactions like task toggling work) ----

let tasks = [
  { id: 1, title: 'Record campus vlog intro', description: 'Golden hour shoot near the fountain', type: 'record', status: 'pending', priority: 'high', platform: 'instagram', dueDate: new Date().toISOString(), estimatedMinutes: 45, contentId: 101, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 2, title: 'Edit hostel life reel', description: null, type: 'edit', status: 'in_progress', priority: 'medium', platform: 'instagram', dueDate: new Date().toISOString(), estimatedMinutes: 60, contentId: 102, createdAt: new Date(Date.now() - 72000000).toISOString() },
  { id: 3, title: 'Write caption for exam-week meme', description: 'Keep it relatable', type: 'caption', status: 'done', priority: 'low', platform: 'linkedin', dueDate: new Date().toISOString(), estimatedMinutes: 15, contentId: 103, createdAt: new Date(Date.now() - 50000000).toISOString() },
  { id: 4, title: 'Script AI-tools-for-students video', description: null, type: 'script', status: 'pending', priority: 'high', platform: 'youtube', dueDate: new Date(Date.now() + 86400000).toISOString(), estimatedMinutes: 90, contentId: 104, createdAt: new Date(Date.now() - 40000000).toISOString() },
];

const academicEvents = [
  { id: 1, title: 'DBMS Mid-Sem Exam', type: 'exam', date: new Date(Date.now() + 3 * 86400000).toISOString(), startTime: '10:00', endTime: '12:00', location: 'Block A - 204', notes: null, isHighPriority: true, createdAt: new Date().toISOString() },
  { id: 2, title: 'ML Assignment 3 Due', type: 'assignment', date: new Date(Date.now() + 5 * 86400000).toISOString(), startTime: null, endTime: null, location: null, notes: 'Submit on portal', isHighPriority: true, createdAt: new Date().toISOString() },
  { id: 3, title: 'Robotics Club Meet', type: 'club', date: new Date(Date.now() + 2 * 86400000).toISOString(), startTime: '17:00', endTime: '18:30', location: 'Lab 3', notes: null, isHighPriority: false, createdAt: new Date().toISOString() },
];

const busyWeeks = [
  { weekStart: new Date().toISOString(), weekEnd: new Date(Date.now() + 6 * 86400000).toISOString(), loadLevel: 'heavy', loadScore: 78, reasons: ['2 exams', '1 assignment deadline'], aiSuggestion: 'Batch-record content this weekend before exams hit.' },
  { weekStart: new Date(Date.now() + 7 * 86400000).toISOString(), weekEnd: new Date(Date.now() + 13 * 86400000).toISOString(), loadLevel: 'moderate', loadScore: 45, reasons: ['1 club event'], aiSuggestion: 'Good week to post 2-3 pieces of content.' },
];

let memoryItems = [
  { id: 1, type: 'hook', title: 'POV opener', content: '"POV: it\'s 2am and the assignment is due at 9"', tags: ['relatable', 'exam'], platform: 'instagram', timesUsed: 12, lastUsedAt: new Date(Date.now() - 86400000).toISOString(), performanceNote: 'Best performing hook this month', createdAt: new Date(Date.now() - 2000000000).toISOString() },
  { id: 2, type: 'template', title: 'Campus tour template', content: 'Intro → 3 spots → outro CTA', tags: ['campus', 'template'], platform: 'youtube', timesUsed: 5, lastUsedAt: new Date(Date.now() - 500000000).toISOString(), performanceNote: null, createdAt: new Date(Date.now() - 3000000000).toISOString() },
  { id: 3, type: 'caption', title: 'Exam week caption', content: 'Surviving on caffeine and hope ☕📚', tags: ['exam', 'funny'], platform: 'instagram', timesUsed: 8, lastUsedAt: new Date(Date.now() - 200000000).toISOString(), performanceNote: null, createdAt: new Date(Date.now() - 1000000000).toISOString() },
];

const scheduledPosts = [
  { id: 1, contentId: 101, contentTitle: 'Campus vlog intro', platform: 'instagram', scheduledAt: new Date(Date.now() + 86400000).toISOString(), status: 'scheduled', autoPublish: true, aiRecommended: true, createdAt: new Date().toISOString() },
  { id: 2, contentId: 104, contentTitle: 'AI tools for students', platform: 'youtube', scheduledAt: new Date(Date.now() + 3 * 86400000).toISOString(), status: 'scheduled', autoPublish: false, aiRecommended: true, createdAt: new Date().toISOString() },
];

const scheduleRecommendations = [
  { dayOfWeek: 'Wednesday', timeSlot: '7:00 PM', platform: 'instagram', score: 92, reason: 'Your audience is most active after evening classes', academicConflict: false },
  { dayOfWeek: 'Saturday', timeSlot: '11:00 AM', platform: 'youtube', score: 87, reason: 'Weekend mornings show highest watch time', academicConflict: false },
  { dayOfWeek: 'Monday', timeSlot: '9:00 AM', platform: 'linkedin', score: 65, reason: 'Conflicts with your 9 AM lecture', academicConflict: true },
];

// ---- Platform-specific mock data (so filtering by platform visibly changes results) ----

const workspaces = [
  { platform: 'instagram', handle: '@alex.creates', followers: 4820, totalViews: 189000, totalContent: 34, draftsCount: 3, scheduledCount: 2, publishedCount: 29, avgEngagementRate: 6.4, lastPostDate: new Date(Date.now() - 86400000).toISOString() },
  { platform: 'youtube', handle: 'Alex Creator', followers: 1240, totalViews: 92000, totalContent: 12, draftsCount: 1, scheduledCount: 1, publishedCount: 10, avgEngagementRate: 4.1, lastPostDate: new Date(Date.now() - 3 * 86400000).toISOString() },
  { platform: 'linkedin', handle: 'Alex C.', followers: 680, totalViews: 15000, totalContent: 8, draftsCount: 0, scheduledCount: 0, publishedCount: 8, avgEngagementRate: 3.2, lastPostDate: new Date(Date.now() - 5 * 86400000).toISOString() },
];

const workspaceStatsByPlatform: Record<string, any> = {
  instagram: {
    platform: 'instagram',
    weeklyViews: Array.from({ length: 7 }).map((_, i) => ({ date: new Date(Date.now() - (6 - i) * 86400000).toISOString(), value: 8000 + Math.round(Math.random() * 4000), label: null })),
    topContent: [
      { id: 101, title: 'Campus vlog intro', type: 'reel', platform: 'instagram', status: 'published', thumbnailUrl: null, script: null, hook: 'POV: it\'s 2am', captions: null, hashtags: ['#campuslife', '#college'], scheduledAt: null, publishedAt: new Date(Date.now() - 86400000).toISOString(), views: 42000, likes: 3800, comments: 210, shares: 340, createdAt: new Date().toISOString() },
    ],
    bestPostingTimes: ['7:00 PM', '9:30 PM'],
    audienceInsights: { ageGroup: '18-24', topLocations: ['Bengaluru', 'Mumbai', 'Delhi'], activeHours: ['7-9 PM', '10-11 PM'], genderSplit: { male: 42, female: 55, other: 3 } },
  },
  youtube: {
    platform: 'youtube',
    weeklyViews: Array.from({ length: 7 }).map((_, i) => ({ date: new Date(Date.now() - (6 - i) * 86400000).toISOString(), value: 3000 + Math.round(Math.random() * 2000), label: null })),
    topContent: [
      { id: 104, title: 'AI tools for students', type: 'video', platform: 'youtube', status: 'scheduled', thumbnailUrl: null, script: null, hook: null, captions: null, hashtags: ['#aitools', '#studytips'], scheduledAt: new Date(Date.now() + 3 * 86400000).toISOString(), publishedAt: null, views: null, likes: null, comments: null, shares: null, createdAt: new Date().toISOString() },
    ],
    bestPostingTimes: ['11:00 AM Saturday'],
    audienceInsights: { ageGroup: '18-22', topLocations: ['Bengaluru', 'Hyderabad'], activeHours: ['10-12 PM'], genderSplit: { male: 58, female: 40, other: 2 } },
  },
  linkedin: {
    platform: 'linkedin',
    weeklyViews: Array.from({ length: 7 }).map((_, i) => ({ date: new Date(Date.now() - (6 - i) * 86400000).toISOString(), value: 500 + Math.round(Math.random() * 500), label: null })),
    topContent: [
      { id: 103, title: 'Exam-week meme', type: 'post', platform: 'linkedin', status: 'published', thumbnailUrl: null, script: null, hook: null, captions: 'Surviving on caffeine ☕', hashtags: ['#examweek'], scheduledAt: null, publishedAt: new Date(Date.now() - 50000000).toISOString(), views: 3100, likes: 240, comments: 18, shares: 12, createdAt: new Date().toISOString() },
    ],
    bestPostingTimes: ['9:00 AM Tuesday'],
    audienceInsights: { ageGroup: '20-25', topLocations: ['Bengaluru'], activeHours: ['9-10 AM'], genderSplit: { male: 50, female: 48, other: 2 } },
  },
};

const growthChartByPeriod: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90 };

const burnoutStatus = {
  riskPercent: 58,
  riskLevel: 'moderate',
  editingHoursThisWeek: 9,
  studyWorkloadScore: 72,
  postingFrequency: 4,
  upcomingDeadlinesCount: 2,
  factors: [
    { label: 'Editing hours', value: '9 hrs this week', severity: 'medium' },
    { label: 'Exam proximity', value: 'DBMS exam in 3 days', severity: 'high' },
  ],
  recommendations: [
    { action: 'batch_content', title: 'Batch record this weekend', description: 'Free up weekday time before your exam', urgency: 'this_week' },
    { action: 'take_break', title: 'Take a rest day', description: 'Your editing hours are trending up', urgency: 'next_week' },
  ],
  weeklyTrend: Array.from({ length: 7 }).map((_, i) => ({ date: new Date(Date.now() - (6 - i) * 86400000).toISOString(), value: 40 + Math.round(Math.random() * 30), label: null })),
};

// ---- Handlers ----

export const handlers = [
  http.get('/api/dashboard/summary', () => {
    return HttpResponse.json({
      user: { id: 'u1', name: 'Alex Creator', email: 'alex@college.edu', avatar: null, college: 'BMS Institute of Technology', year: '3rd Year', creatorHandle: '@alex.creates', joinedAt: new Date(Date.now() - 20000000000).toISOString() },
      todaysTasks: tasks,
      upcomingEvents: academicEvents,
      productivityScore: 74,
      burnoutRisk: 58,
      scheduledPostsToday: 1,
      weeklyCalendar: Array.from({ length: 7 }).map((_, i) => ({
        date: new Date(Date.now() + i * 86400000).toISOString(),
        dayName: new Date(Date.now() + i * 86400000).toLocaleDateString('en-US', { weekday: 'short' }),
        taskCount: Math.round(Math.random() * 4),
        eventCount: Math.round(Math.random() * 2),
        scheduledPosts: Math.round(Math.random() * 2),
        load: ['light', 'medium', 'heavy'][Math.floor(Math.random() * 3)],
      })),
      aiRecommendations: [
        { id: 1, type: 'batch_content', title: 'Batch your reels this weekend', description: 'You have a light Saturday — great time to film 3-4 pieces', priority: 'high', actionLabel: 'Plan session' },
        { id: 2, type: 'rest', title: 'Consider a rest day', description: 'Your editing hours are trending up before exams', priority: 'medium', actionLabel: null },
      ],
      quickStats: { totalFollowers: 6740, totalViews: 296000, contentThisWeek: 3, streakDays: 12 },
    });
  }),

  http.get('/api/tasks', ({ request }) => {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const filtered = status ? tasks.filter((t) => t.status === status) : tasks;
    return HttpResponse.json(filtered);
  }),

  http.patch('/api/tasks/:id', async ({ params, request }) => {
    const id = Number(params.id);
    const body = (await request.json()) as Record<string, unknown>;
    tasks = tasks.map((t) => (t.id === id ? { ...t, ...body } : t));
    return HttpResponse.json(tasks.find((t) => t.id === id));
  }),

  http.get('/api/academic/events', ({ request }) => {
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const filtered = type ? academicEvents.filter((e) => e.type === type) : academicEvents;
    return HttpResponse.json(filtered);
  }),

  http.get('/api/academic/busy-weeks', () => HttpResponse.json(busyWeeks)),

  http.get('/api/memory', ({ request }) => {
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const query = url.searchParams.get('query')?.toLowerCase();
    let filtered = memoryItems;
    if (type) filtered = filtered.filter((m) => m.type === type);
    if (query) filtered = filtered.filter((m) => m.title.toLowerCase().includes(query) || m.content.toLowerCase().includes(query) || m.tags.some((t) => t.toLowerCase().includes(query)));
    return HttpResponse.json(filtered);
  }),

  http.delete('/api/memory/:id', ({ params }) => {
    memoryItems = memoryItems.filter((m) => m.id !== Number(params.id));
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/workspaces', () => HttpResponse.json(workspaces)),

  http.get('/api/workspaces/:platform/stats', ({ params }) => {
    const platform = String(params.platform);
    return HttpResponse.json(workspaceStatsByPlatform[platform] ?? workspaceStatsByPlatform.instagram);
  }),

  http.get('/api/schedule/posts', () => HttpResponse.json(scheduledPosts)),

  http.get('/api/schedule/recommendations', () => HttpResponse.json(scheduleRecommendations)),

  http.get('/api/analytics/overview', () => {
    return HttpResponse.json({
      totalFollowers: 6740,
      totalViews: 296000,
      totalLikes: 18400,
      avgEngagement: 5.9,
      bestPerformingPlatform: 'instagram',
      contentPublishedThisMonth: 14,
      viewsThisWeek: 38000,
      followersGainedThisMonth: 320,
      platformBreakdown: [
        { platform: 'instagram', followers: 4820, views: 189000, engagement: 6.4, growth: 8.2 },
        { platform: 'youtube', followers: 1240, views: 92000, engagement: 4.1, growth: 12.5 },
        { platform: 'linkedin', followers: 680, views: 15000, engagement: 3.2, growth: 4.1 },
      ],
      aiCoachInsight: 'Instagram reels are your strongest format — consider repurposing your top YouTube video into a 3-part reel series.',
    });
  }),

  http.get('/api/analytics/growth-chart', ({ request }) => {
    const url = new URL(request.url);
    const period = url.searchParams.get('period') ?? '30d';
    const platform = url.searchParams.get('platform') ?? 'all';
    const days = growthChartByPeriod[period] ?? 30;
    const base = platform === 'youtube' ? 1200 : platform === 'linkedin' ? 600 : 4800;
    const data = Array.from({ length: days }).map((_, i) => ({
      date: new Date(Date.now() - (days - 1 - i) * 86400000).toISOString(),
      value: base + Math.round(Math.random() * base * 0.3) + i * 10,
      label: null,
    }));
    return HttpResponse.json(data);
  }),

  http.get('/api/burnout/status', () => HttpResponse.json(burnoutStatus)),

  http.get('/api/healthz', () => HttpResponse.json({ status: 'ok' })),
];