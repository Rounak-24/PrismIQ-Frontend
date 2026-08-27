import axios from 'axios';
import toast from 'react-hot-toast';

// Toggle to false when deploying against a real backend
const USE_MOCK = false;
const mockOtps = {};

// Clear all dummy mock database records from localStorage
if (typeof window !== 'undefined') {
  window.localStorage.removeItem('marketing_platform_mock_db');
}

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock database state synced with localStorage for a robust mock experience
const getInitialMockData = () => {
  const defaultWorkspaces = [
    { id: 'w1', name: 'Acme Marketing Agency', logo: null },
    { id: 'w2', name: 'Global Retail Campaign', logo: null },
  ];
  const defaultWorkspace = defaultWorkspaces[0];
  const defaultUsers = [
    { id: '1', name: 'John Admin', email: 'admin@acme.com', role: 'Admin', status: 'Active' },
    { id: '2', name: 'Alice Analyst', email: 'analyst@acme.com', role: 'Analyst', status: 'Active' },
    { id: '3', name: 'Bob Viewer', email: 'viewer@acme.com', role: 'Viewer', status: 'Active' },
  ];

  const defaultDashboards = [
    {
      id: 'd1',
      title: 'Q2 Campaign Performance',
      created: '2026-05-10T12:00:00Z',
      kpis: [
        { label: 'Total Revenue', value: 128000, unit: 'currency', change: 12.4 },
        { label: 'Total Spend', value: 34000, unit: 'currency', change: -3.2 },
        { label: 'ROI', value: 276, unit: 'percentage', change: 18.1 },
        { label: 'CTR', value: 4.2, unit: 'percentage', change: 0.8 },
      ],
      charts: [
        {
          type: 'bar',
          title: 'Revenue by Campaign',
          xKey: 'campaign',
          yKey: 'revenue',
          data: [
            { campaign: 'Google Search Ads', revenue: 54000 },
            { campaign: 'Facebook Video Promo', revenue: 38000 },
            { campaign: 'LinkedIn Lead Gen', revenue: 22000 },
            { campaign: 'Instagram Influencer', revenue: 14000 },
          ],
        },
        {
          type: 'line',
          title: 'Conversion Trends',
          xKey: 'date',
          yKey: 'conversions',
          data: [
            { date: 'May 01', conversions: 120 },
            { date: 'May 08', conversions: 180 },
            { date: 'May 15', conversions: 150 },
            { date: 'May 22', conversions: 240 },
            { date: 'May 29', conversions: 310 },
          ],
        },
      ],
      insights: [
        'Google Search Ads achieved 35% higher ROI than Facebook Ads.',
        'Campaign performance peaked in the final week of May with 310 conversions.',
      ],
    },
    {
      id: 'd2',
      title: 'Social Media Breakdown',
      created: '2026-06-02T09:15:00Z',
      kpis: [
        { label: 'Total Revenue', value: 64200, unit: 'currency', change: 8.6 },
        { label: 'Total Spend', value: 18900, unit: 'currency', change: 4.5 },
        { label: 'ROI', value: 240, unit: 'percentage', change: 3.2 },
        { label: 'CTR', value: 5.8, unit: 'percentage', change: 1.5 },
      ],
      charts: [
        {
          type: 'pie',
          title: 'Spend Share',
          xKey: 'name',
          yKey: 'value',
          data: [
            { name: 'Facebook', value: 9500 },
            { name: 'Instagram', value: 5400 },
            { name: 'TikTok', value: 4000 },
          ],
        },
        {
          type: 'area',
          title: 'Weekly Engagement Trend',
          xKey: 'week',
          yKey: 'engagement',
          data: [
            { week: 'Wk 1', engagement: 1200 },
            { week: 'Wk 2', engagement: 1800 },
            { week: 'Wk 3', engagement: 2300 },
            { week: 'Wk 4', engagement: 3100 },
          ],
        },
      ],
      insights: [
        'TikTok spend efficiency increased by 12% following content pivots.',
        'Instagram represents the highest CTR channel at 5.8%.',
      ],
      follow_up_questions: [
        'Show me TikTok spend metrics',
        'Compare Google vs Instagram CTR',
      ],
    },
  ];

  const defaultChatSessions = [
    { id: 's1', title: 'Q2 Performance Inquiry', workspaceId: 'w1', created: '2026-06-18T10:00:00Z' },
  ];

  const defaultChatMessages = {
    s1: [
      {
        id: 'm1',
        sender: 'user',
        text: 'Show me our Q2 performance dashboard',
        timestamp: '2026-06-18T10:00:00Z',
      },
      {
        id: 'm2',
        sender: 'ai',
        text: 'Here is the generated summary for Q2 Campaign Performance.',
        dashboard: defaultDashboards[0],
      },
    ],
  };

  const defaultUploadedFiles = [
    {
      id: 'f1',
      name: 'campaign_leads_june.csv',
      filename: 'campaign_leads_june.csv',
      size: '145408',
      format: 'text/csv',
      uploadedBy: 'TestAcc001',
      uploadedAt: '2026-06-15T14:30:00Z',
      createdAt: '2026-06-15T14:30:00Z',
      supabaseFileName: 'w1_1700000000000_campaign_leads_june.csv',
      supabaseFilePath: 'workspace-w1/1700000000000-campaign_leads_june.csv',
    },
  ];

  const defaultUserWorkspaces = {
    'admin@acme.com': [
      { id: 'w1', name: 'Acme Marketing Agency', role: 'Admin', status: 'Active' },
      { id: 'w2', name: 'Global Retail Campaign', role: 'Viewer', status: 'Active' }
    ],
    'analyst@acme.com': [
      { id: 'w1', name: 'Acme Marketing Agency', role: 'Analyst', status: 'Active' },
      { id: 'w2', name: 'Global Retail Campaign', role: 'Viewer', status: 'Active' }
    ],
    'viewer@acme.com': [
      { id: 'w1', name: 'Acme Marketing Agency', role: 'Viewer', status: 'Active' },
      { id: 'w2', name: 'Global Retail Campaign', role: 'Viewer', status: 'Active' }
    ]
  };

  const defaultRbacRoles = [
    { role: 'Admin', permissions: ['view_analytics', 'upload_datasets', 'manage_members', 'manage_settings'] },
    { role: 'Analyst', permissions: ['view_analytics', 'upload_datasets'] },
    { role: 'Viewer', permissions: ['view_analytics'] }
  ];

  return {
    workspace: defaultWorkspace,
    workspaces: defaultWorkspaces,
    users: defaultUsers,
    userWorkspaces: defaultUserWorkspaces,
    rbacRoles: defaultRbacRoles,
    dashboards: defaultDashboards,
    chatSessions: defaultChatSessions,
    chatMessages: defaultChatMessages,
    uploadedFiles: defaultUploadedFiles,
  };
};

// Lazy initialization of mock DB
const getMockDB = () => {
  const db = localStorage.getItem('marketing_platform_mock_db');
  if (db) {
    try {
      const parsed = JSON.parse(db);
      // Validate that the mock DB is up to date (has workspaces list and w1 id)
      if (parsed && parsed.workspaces && parsed.workspaces.length > 0 && parsed.workspaces[0].id) {
        return parsed;
      }
      console.warn('Stale mock database format detected. Resetting localStorage DB to initial schema.');
    } catch (e) {
      console.error('Failed to parse mock DB', e);
    }
  }
  const initial = getInitialMockData();
  localStorage.setItem('marketing_platform_mock_db', JSON.stringify(initial));
  return initial;
};

const saveMockDB = (db) => {
  localStorage.setItem('marketing_platform_mock_db', JSON.stringify(db));
};

// Helper functions to retrieve/modify/remove auth storage dynamically for isolated sessionStorage
const getAuthStorage = () => {
  return sessionStorage.getItem('auth-storage');
};

const setAuthStorage = (value) => {
  sessionStorage.setItem('auth-storage', value);
};

const removeAuthStorage = () => {
  sessionStorage.removeItem('auth-storage');
  localStorage.removeItem('auth-storage');
};

// Request Interceptor: Attach Auth Token
axiosInstance.interceptors.request.use(
  (config) => {
    const authStore = getAuthStorage();
    if (authStore) {
      try {
        const parsed = JSON.parse(authStore);
        const token = parsed?.state?.accessToken;
        if (token) {
          config.headers['Authorization'] = `Bearer ${token}`;
        }
      } catch (err) {
        console.error('Error attaching auth token', err);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Real API vs Intercepted Mock API
if (USE_MOCK) {
  axiosInstance.interceptors.request.use(async (config) => {
    // Force requests to wait slightly to simulate real network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const db = getMockDB();
    const url = config.url || '';
    const method = (config.method || 'get').toLowerCase();

    const getRequestData = (data) => {
      if (!data) return {};
      if (typeof data === 'string') {
        try {
          return JSON.parse(data);
        } catch (e) {
          return {};
        }
      }
      return data;
    };

    // Utility: Parse route params like /api/dashboards/:id
    const matchRoute = (pattern, path) => {
      const patternParts = pattern.split('/');
      const pathParts = path.split('/');
      if (patternParts.length !== pathParts.length) return null;
      const params = {};
      for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(':')) {
          params[patternParts[i].slice(1)] = pathParts[i];
        } else if (patternParts[i] !== pathParts[i]) {
          return null;
        }
      }
      return params;
    };

    const getLoggedUserEmail = () => {
      const authHeader = config.headers['Authorization'] || '';
      const match = authHeader.match(/mock-access-token-([^#-]+)/);
      return match ? match[1].toLowerCase() : 'admin@acme.com';
    };

    let responseData = null;
    let status = 200;

    try {
      // 1. Auth Endpoint Mocks
      if (url.includes('/auth/login')) {
        const { email, password } = getRequestData(config.data);
        const existingUser = email
          ? db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
          : null;

        if (existingUser && existingUser.status === 'Inactive') {
          status = 403;
          responseData = { message: 'Your account has been deactivated. Please contact your administrator.' };
        } else if (email && password.length >= 6) {
          let role = existingUser ? existingUser.role : 'Admin';
          let name = existingUser ? existingUser.name : 'Marketing Lead';
          
          if (existingUser && existingUser.status === 'Pending') {
            existingUser.status = 'Active';
            saveMockDB(db);
          }

          if (!existingUser) {
            if (email.includes('analyst')) {
              role = 'Analyst';
              name = 'Jane Analyst';
            } else if (email.includes('viewer')) {
              role = 'Viewer';
              name = 'Bob Viewer';
            }
          }

          if (!db.userWorkspaces) {
            db.userWorkspaces = {};
          }

          responseData = {
            user: { id: existingUser ? existingUser.id : 'usr-1', email, name },
            accessToken: 'mock-access-token-' + email.toLowerCase() + '-' + Date.now(),
            refreshToken: 'mock-refresh-token-' + email.toLowerCase() + '-' + Date.now(),
          };
        } else {
          status = 400;
          responseData = { message: 'Invalid credentials. Password must be at least 6 characters.' };
        }
      } else if (url.includes('/auth/register')) {
        const { name, email, organization } = getRequestData(config.data);
        
        const emailExists = email && db.users.some((u) => u.email.toLowerCase() === email.toLowerCase());
        
        if (emailExists) {
          status = 409;
          responseData = { message: 'This email is already registered. Redirecting to login...' };
        } else {
          // Add new admin user to mock database users list
          const newAdmin = {
            id: 'usr-' + (db.users.length + 1),
            name,
            email,
            role: 'Admin',
            status: 'Active',
            organization,
          };
          db.users.push(newAdmin);
          
          if (!db.userWorkspaces) {
            db.userWorkspaces = {};
          }
          db.userWorkspaces[email.toLowerCase()] = []; // Empty workspace list on signup
          saveMockDB(db);

          responseData = {
            message: 'Registration successful! Welcome to your workspace.',
            user: newAdmin,
            accessToken: 'mock-access-token-' + email.toLowerCase() + '-' + Date.now(),
            refreshToken: 'mock-refresh-token-' + email.toLowerCase() + '-' + Date.now(),
          };
        }
      } else if (url.includes('/auth/forgot-password')) {
        const { email } = getRequestData(config.data);
        const otp = '123456'; // Standard mock OTP code
        mockOtps[email.toLowerCase()] = otp;
        console.log(`[Mock Server] OTP code sent to ${email}: ${otp}`);
        responseData = { message: 'A 6-digit verification code has been sent to your email.' };
      } else if (url.includes('/auth/verify-otp')) {
        const { email, otp } = getRequestData(config.data);
        const savedOtp = mockOtps[email.toLowerCase()];
        if (otp === '123456' || (savedOtp && savedOtp === otp)) {
          responseData = { message: 'Security code verified successfully.' };
        } else {
          status = 400;
          responseData = { message: 'The verification code you entered is invalid.' };
        }
      } else if (url.includes('/auth/reset-password')) {
        const { email, otp, password, confirmPassword } = getRequestData(config.data);
        if (password !== confirmPassword) {
          status = 400;
          responseData = { message: 'Passwords do not match.' };
        } else {
          const matchedUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
          if (matchedUser) {
            matchedUser.password = password;
            saveMockDB(db);
          }
          if (mockOtps[email.toLowerCase()]) {
            delete mockOtps[email.toLowerCase()];
          }
          responseData = { message: 'Password has been reset successfully.' };
        }
      } else if (url.includes('/auth/verify-email')) {
        const urlObj = new URL(url, 'http://localhost');
        const tokenVal = urlObj.searchParams.get('token') || '';
        const email = getLoggedUserEmail();
        
        // Mock update user status to Active
        const matchedUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (matchedUser) {
          matchedUser.status = 'Active';
          saveMockDB(db);
        }
        
        responseData = { message: 'Email verified successfully!' };
      } else if (url.includes('/auth/refresh')) {
        const { refreshToken } = getRequestData(config.data);
        if (refreshToken) {
          responseData = {
            accessToken: 'mock-refreshed-token-' + Date.now(),
            refreshToken: 'mock-refreshed-token-' + Date.now(),
          };
        } else {
          status = 400;
          responseData = { message: 'Refresh token is required to renew session.' };
        }
      } else if (url.includes('/auth/logout')) {
        responseData = { message: 'Logged out successfully.' };
      } else if (url.includes('/users/deactivate') && method === 'post') {
        const email = getLoggedUserEmail();
        const matchedUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (matchedUser) {
          matchedUser.status = 'Inactive';
          saveMockDB(db);
          responseData = {
            success: true,
            statusCode: 200,
            data: {
              isActive: false
            },
            message: 'Account has been deactivated successfully'
          };
        } else {
          status = 404;
          responseData = { message: 'Logged-in user profile not found.' };
        }
      } else if (url.includes('/users/recover') && method === 'post') {
        const { email } = getRequestData(config.data);
        const matchedUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (matchedUser) {
          matchedUser.status = 'Active';
          saveMockDB(db);
          responseData = {
            success: true,
            message: 'Account recovered successfully! You can now log in.'
          };
        } else {
          status = 404;
          responseData = { message: 'No account found with this email address.' };
        }
      } else if (url.includes('/users/profile') && method === 'put') {
        const body = getRequestData(config.data);
        const email = getLoggedUserEmail();
        const matchedUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (matchedUser) {
          if (body.name) matchedUser.name = body.name;
          saveMockDB(db);
          responseData = {
            success: true,
            statusCode: 200,
            data: {
              name: matchedUser.name
            },
            message: 'Name has been updated successfully'
          };
        } else {
          status = 404;
          responseData = { message: 'Logged-in user profile not found.' };
        }
      }

      // 2. Dashboards CRUD Mocks
      else if (url.startsWith('/dashboards') && !url.startsWith('/dashboards/') && url !== '/dashboards/save' && method === 'get') {
        const urlObj = new URL(url, 'http://localhost');
        const queryWorkspaceId = config.params?.workspaceId || urlObj.searchParams.get('workspaceId') || 'w1';
        responseData = db.dashboards.filter((d) => d.workspaceId === queryWorkspaceId);
      } else if (url === '/dashboards/save' && method === 'post') {
        const body = getRequestData(config.data);
        const newDashboard = {
          ...(body.dashboard || body),
          workspaceId: body.workspaceId || 'w1',
          id: 'd' + (db.dashboards.length + 1),
          created: new Date().toISOString(),
        };
        db.dashboards.push(newDashboard);
        saveMockDB(db);
        responseData = newDashboard;
      } else if (url.startsWith('/dashboards/delete/')) {
        const params = matchRoute('/dashboards/delete/:id', url);
        if (params && params.id) {
          const index = db.dashboards.findIndex((d) => d.id === params.id);
          if (method === 'delete') {
            if (index !== -1) {
              db.dashboards.splice(index, 1);
              saveMockDB(db);
              responseData = { message: 'Dashboard deleted successfully' };
            } else {
              status = 404;
              responseData = { message: 'Dashboard not found' };
            }
          }
        }
      } else if (url.startsWith('/dashboards/')) {
        const params = matchRoute('/dashboards/:id', url);
        if (params && params.id) {
          const index = db.dashboards.findIndex((d) => d.id === params.id);
          if (method === 'get') {
            if (index !== -1) {
              responseData = db.dashboards[index];
            } else {
              status = 404;
              responseData = { message: 'Dashboard not found' };
            }
          }
        }
      }

      // 3. Workspace Settings Mocks
      else if (url === '/workspace/settings' && method === 'get') {
        responseData = db.workspace;
      } else if (url === '/workspace/settings' && method === 'put') {
        const updatedSettings = getRequestData(config.data);
        db.workspace = { ...db.workspace, ...updatedSettings };
        if (db.workspaces) {
          const idx = db.workspaces.findIndex((w) => w.id === db.workspace.id);
          if (idx !== -1) {
            db.workspaces[idx] = { ...db.workspaces[idx], ...updatedSettings };
          }
        }
        saveMockDB(db);
        responseData = db.workspace;
      } else if (url === '/workspaces' && method === 'get') {
        const email = getLoggedUserEmail();
        if (!db.userWorkspaces) {
          db.userWorkspaces = {};
        }
        responseData = db.userWorkspaces[email.toLowerCase()] || [];
      } else if (url === '/workspaces' && method === 'post') {
        const email = getLoggedUserEmail();
        const body = getRequestData(config.data);
        const newWorkspace = {
          id: 'w' + ((db.workspaces ? db.workspaces.length : 0) + 1),
          name: body.name || 'New Workspace',
          logo: null,
        };
        if (!db.workspaces) {
          db.workspaces = [];
        }
        db.workspaces.push(newWorkspace);
        
        if (!db.userWorkspaces) {
          db.userWorkspaces = {};
        }
        if (!db.userWorkspaces[email.toLowerCase()]) {
          db.userWorkspaces[email.toLowerCase()] = [];
        }
        db.userWorkspaces[email.toLowerCase()].push({
          id: newWorkspace.id,
          name: newWorkspace.name,
          role: 'Admin',
          status: 'Active'
        });
        saveMockDB(db);
        responseData = newWorkspace;
      } else if (url === '/workspaces/join' && method === 'post') {
        const { token, email, password, name } = getRequestData(config.data);
        const tokenParts = (token || '').split('-');
        const workspaceId = tokenParts[2] || 'w1';
        const role = tokenParts[3] || 'Viewer';
        
        const wsObj = db.workspaces ? db.workspaces.find((w) => w.id === workspaceId) : null;
        const workspaceName = wsObj ? wsObj.name : 'Marketing Workspace';
        
        let userObj = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!userObj) {
          userObj = {
            id: 'usr-' + (db.users.length + 1),
            name: name || 'New Colleague',
            email,
            role,
            status: 'Active',
          };
          db.users.push(userObj);
        } else {
          userObj.status = 'Active';
        }
        
        if (password) {
          userObj.password = password;
        }
        
        if (!db.userWorkspaces) {
          db.userWorkspaces = {};
        }
        if (!db.userWorkspaces[email.toLowerCase()]) {
          db.userWorkspaces[email.toLowerCase()] = [];
        }
        const alreadyMember = db.userWorkspaces[email.toLowerCase()].some((s) => s.id === workspaceId);
        if (!alreadyMember) {
          db.userWorkspaces[email.toLowerCase()].push({
            id: workspaceId,
            name: workspaceName,
            role,
            status: 'Active'
          });
        }
        
        saveMockDB(db);
        
        responseData = {
          message: 'Workspace joined successfully!',
          user: userObj,
          workspaces: db.userWorkspaces[email.toLowerCase()],
          accessToken: 'mock-access-token-' + email.toLowerCase() + '-' + Date.now(),
          refreshToken: 'mock-refresh-token-' + email.toLowerCase() + '-' + Date.now(),
        };
      } else if (url === '/workspaces/users' && method === 'get') {
        responseData = db.users;
      } else if (url === '/workspaces/invite' && method === 'post') {
        const payload = getRequestData(config.data);
        const { name, email, role, workspaceId, inviterName, workspaceName } = payload;
        
        const userExists = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        
        if (!userExists) {
          status = 404;
          responseData = {
            message: `Invitation failed: No user account found for ${email}. They must register on the platform first.`
          };
        } else {
          if (!db.userWorkspaces) {
            db.userWorkspaces = {};
          }
          if (!db.userWorkspaces[email.toLowerCase()]) {
            db.userWorkspaces[email.toLowerCase()] = [];
          }
          const existingWorkspaceMembership = db.userWorkspaces[email.toLowerCase()].find((s) => s.id === workspaceId);
          
          if (existingWorkspaceMembership) {
            status = 400;
            responseData = { message: `Colleague is already a member of this workspace as ${existingWorkspaceMembership.role}.` };
          } else {
            userExists.status = 'Pending';
            userExists.role = role;
            
            db.userWorkspaces[email.toLowerCase()].push({
              id: workspaceId,
              name: workspaceName,
              role: role,
              status: 'Active'
            });
            
            saveMockDB(db);
            
            responseData = {
              id: userExists.id,
              name: userExists.name,
              email: userExists.email,
              role: role,
              status: 'Pending'
            };
          }
        }
      } else if (url === '/workspaces/users' && method === 'put') {
        const body = getRequestData(config.data);
        const uId = body.userId || body.id;
        if (body && uId) {
          const index = db.users.findIndex((u) => u.id === uId);
          if (index !== -1) {
            db.users[index] = { ...db.users[index], ...body, id: uId };
            
            const userEmail = db.users[index].email.toLowerCase();
            if (db.userWorkspaces && db.userWorkspaces[userEmail]) {
              db.userWorkspaces[userEmail] = db.userWorkspaces[userEmail].map(space => {
                if (space.id === body.workspaceId) {
                  const updatedSpace = { ...space };
                  if (body.role !== undefined) updatedSpace.role = body.role;
                  if (body.status !== undefined) updatedSpace.status = body.status;
                  return updatedSpace;
                }
                return space;
              });
            }
            
            saveMockDB(db);
            const updatedFields = {};
            if (body.role !== undefined) updatedFields.role = body.role;
            if (body.status !== undefined) updatedFields.status = body.status;
            responseData = updatedFields;
          } else {
            status = 404;
            responseData = { message: 'User not found' };
          }
        } else {
          status = 400;
          responseData = { message: 'User ID is required in the body' };
        }
      } else if (url === '/workspaces/users/delete' && method === 'post') {
        const { userId, workspaceId } = getRequestData(config.data);
        const userObj = db.users.find((u) => u.id === userId);
        if (!userObj) {
          status = 404;
          responseData = { message: 'User not found in system.' };
        } else {
          const email = userObj.email.toLowerCase();
          if (db.userWorkspaces && db.userWorkspaces[email]) {
            db.userWorkspaces[email] = db.userWorkspaces[email].filter((space) => space.id !== workspaceId);
          }
          saveMockDB(db);
          responseData = { message: 'Member removed from workspace successfully' };
        }
      } else if (url.startsWith('/workspaces/leave/')) {
        const params = matchRoute('/workspaces/leave/:workspaceId', url);
        if (params && params.workspaceId) {
          const email = getLoggedUserEmail();
          if (db.userWorkspaces && db.userWorkspaces[email.toLowerCase()]) {
            db.userWorkspaces[email.toLowerCase()] = db.userWorkspaces[email.toLowerCase()].filter(
              (w) => w.id !== params.workspaceId
            );
            saveMockDB(db);
            responseData = { message: 'Left workspace successfully.' };
          } else {
            status = 404;
            responseData = { message: 'User workspaces record not found.' };
          }
        }
      } else if (url.startsWith('/workspaces/')) {
        const params = matchRoute('/workspaces/:id', url);
        if (params && params.id) {
          if (!db.workspaces) {
            db.workspaces = [db.workspace];
          }
          const index = db.workspaces.findIndex((w) => w.id === params.id);
          if (index !== -1) {
            if (method === 'put') {
              const body = getRequestData(config.data);
              db.workspaces[index] = { ...db.workspaces[index], ...body };
              if (db.workspace && db.workspace.id === params.id) {
                db.workspace = { ...db.workspace, ...body };
              }
              saveMockDB(db);
              responseData = db.workspaces[index];
            } else if (method === 'delete') {
              db.workspaces.splice(index, 1);
              if (db.workspace && db.workspace.id === params.id) {
                db.workspace = db.workspaces[0] || null;
              }
              saveMockDB(db);
              responseData = { message: 'Workspace deleted successfully' };
            }
          } else {
            status = 404;
            responseData = { message: 'Workspace not found' };
          }
        }
      } else if (url.startsWith('/users/') && url.endsWith('/workspaces') && method === 'get') {
        const params = matchRoute('/users/:userId/workspaces', url);
        if (params && params.userId) {
          const userObj = db.users.find((u) => u.id === params.userId);
          const email = userObj ? userObj.email.toLowerCase() : '';
          if (!db.userWorkspaces) {
            db.userWorkspaces = {};
          }
          responseData = db.userWorkspaces[email] || [];
        } else {
          status = 400;
          responseData = { message: 'Invalid user ID param' };
        }
      } else if (url.startsWith('/workspaces/') && url.endsWith('/members') && method === 'get') {
        const params = matchRoute('/workspaces/:workspaceId/members', url);
        if (params && params.workspaceId) {
          if (!db.userWorkspaces) {
            db.userWorkspaces = {};
          }
          const membersObj = db.users.filter(u => {
            const spaces = db.userWorkspaces[u.email.toLowerCase()] || [];
            return spaces.some(s => s.id === params.workspaceId);
          }).map(u => {
            const spaces = db.userWorkspaces[u.email.toLowerCase()] || [];
            const targetSpace = spaces.find(s => s.id === params.workspaceId);
            return {
              ...u,
              role: targetSpace ? targetSpace.role : u.role
            };
          });
          responseData = membersObj;
        } else {
          status = 400;
          responseData = { message: 'Invalid workspace ID param' };
        }
      }

      // 4. File Upload Mocks
      else if (url === '/upload' && method === 'post') {
        // Form data simulation
        let workspaceId = 'w1';
        let fileName = 'uploaded_dataset_' + Date.now() + '.csv';
        if (config.data instanceof FormData) {
          workspaceId = config.data.get('workspaceId') || 'w1';
          const fileObj = config.data.get('file');
          if (fileObj && fileObj.name) {
            fileName = fileObj.name;
          }
        } else {
          const body = getRequestData(config.data);
          workspaceId = body.workspaceId || 'w1';
          fileName = body.fileName || fileName;
        }

        const newFile = {
          id: 'f' + (db.uploadedFiles.length + 1),
          name: fileName,
          filename: fileName,
          size: '262144',
          format: 'text/csv',
          uploadedBy: 'TestAcc001',
          uploadedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          supabaseFileName: `${workspaceId}_${Date.now()}_${fileName}`,
          supabaseFilePath: `workspace-${workspaceId}/${Date.now()}-${fileName}`,
        };
        db.uploadedFiles.push(newFile);
        saveMockDB(db);
        responseData = newFile;
      } else if (url === '/upload/files' && method === 'get') {
        responseData = db.uploadedFiles;
      } else if (url.startsWith('/upload/files/') && url.endsWith('/messages')) {
        const params = matchRoute('/upload/files/:id/messages', url);
        if (params && params.id && method === 'get') {
          if (!db.chatMessages) {
            db.chatMessages = {};
          }
          responseData = db.chatMessages[params.id] || [];
        }
      } else if (url.startsWith('/upload/files/')) {
        const params = matchRoute('/upload/files/:id', url);
        if (params && params.id && method === 'delete') {
          const index = db.uploadedFiles.findIndex((f) => f.id === params.id);
          if (index !== -1) {
            db.uploadedFiles.splice(index, 1);
            saveMockDB(db);
            responseData = { message: 'File deleted successfully' };
          } else {
            status = 404;
            responseData = { message: 'File not found' };
          }
        }
      }

      // 5. Analytics Pages Prebuilt Mocks
      else if (url === '/analytics/campaigns' && method === 'get') {
        responseData = {
          kpis: [
            { label: 'Revenue', value: 245000, unit: 'currency', change: 15.2 },
            { label: 'Total Spend', value: 82000, unit: 'currency', change: 2.1 },
            { label: 'ROI', value: 298, unit: 'percentage', change: 12.8 },
            { label: 'CTR', value: 4.8, unit: 'percentage', change: 0.6 },
            { label: 'CPC', value: 1.45, unit: 'currency', change: -3.5 },
            { label: 'CPA', value: 12.5, unit: 'currency', change: -5.1 },
          ],
          campaigns: [
            { id: '1', name: 'Google Ads Search', spend: 32000, conversions: 2400, revenue: 105000, ctr: 4.2 },
            { id: '2', name: 'Facebook Brand Video', spend: 25000, conversions: 1800, revenue: 78000, ctr: 5.6 },
            { id: '3', name: 'LinkedIn Professional Target', spend: 18000, conversions: 900, revenue: 42000, ctr: 3.1 },
            { id: '4', name: 'Instagram Influencer Spark', spend: 7000, conversions: 650, revenue: 20000, ctr: 6.2 },
          ],
          conversionTrends: [
            { date: 'June 01', conversions: 450 },
            { date: 'June 04', conversions: 520 },
            { date: 'June 07', conversions: 480 },
            { date: 'June 10', conversions: 610 },
            { date: 'June 13', conversions: 590 },
            { date: 'June 16', conversions: 720 },
          ],
        };
      } else if (url === '/analytics/channels' && method === 'get') {
        responseData = {
          kpis: [
            { label: 'Google Ads', value: 105000, unit: 'currency', change: 14.5 },
            { label: 'Facebook Ads', value: 78000, unit: 'currency', change: 9.8 },
            { label: 'LinkedIn', value: 42000, unit: 'currency', change: -1.2 },
            { label: 'Instagram', value: 20000, unit: 'currency', change: 25.0 },
          ],
          spendDistribution: [
            { name: 'Google Ads', value: 32000 },
            { name: 'Facebook Ads', value: 25000 },
            { name: 'LinkedIn', value: 18000 },
            { name: 'Instagram', value: 7000 },
          ],
          roiByChannel: [
            { channel: 'Google Ads', roi: 328 },
            { channel: 'Facebook Ads', roi: 312 },
            { channel: 'LinkedIn', roi: 233 },
            { channel: 'Instagram', roi: 285 },
          ],
          revenueTrends: [
            { date: 'Wk 1', 'Google Ads': 22000, 'Facebook Ads': 18000, LinkedIn: 9000, Instagram: 3000 },
            { date: 'Wk 2', 'Google Ads': 25000, 'Facebook Ads': 19000, LinkedIn: 11000, Instagram: 4500 },
            { date: 'Wk 3', 'Google Ads': 28000, 'Facebook Ads': 20000, LinkedIn: 10000, Instagram: 5500 },
            { date: 'Wk 4', 'Google Ads': 30000, 'Facebook Ads': 21000, LinkedIn: 12000, Instagram: 7000 },
          ],
        };
      } else if (url === '/analytics/customers' && method === 'get') {
        responseData = {
          kpis: [
            { label: 'Total Customers', value: 12450, unit: 'number', change: 18.2 },
            { label: 'Avg Revenue per Customer', value: 196, unit: 'currency', change: 4.8 },
            { label: 'Top Segment', value: 0, unit: 'string', change: null, displayValue: 'Millennials' },
          ],
          ageGroups: [
            { group: '18-25', revenue: 32000 },
            { group: '26-35', revenue: 112000 },
            { group: '36-45', revenue: 76000 },
            { group: '46-60', revenue: 45000 },
            { group: '60+', revenue: 18000 },
          ],
          segments: [
            { name: 'VIP Spenders', value: 2450 },
            { name: 'Frequent Buyers', value: 5400 },
            { name: 'Occasional', value: 3100 },
            { name: 'One-time', value: 1500 },
          ],
          locations: [
            { city: 'New York', revenue: 84000 },
            { city: 'San Francisco', revenue: 62000 },
            { city: 'Chicago', revenue: 41000 },
            { city: 'Los Angeles', revenue: 38000 },
            { city: 'Miami', revenue: 20000 },
          ],
        };
      }

      // 6. Conversational AI Chat Mocks
      else if (url.startsWith('/chat/sessions') && !url.startsWith('/chat/sessions/') && method === 'get') {
        const urlObj = new URL(url, 'http://localhost');
        const queryWorkspaceId = config.params?.workspaceId || urlObj.searchParams.get('workspaceId');
        
        let filteredSessions = db.chatSessions || [];
        if (queryWorkspaceId) {
          filteredSessions = filteredSessions.filter(s => s.workspaceId === queryWorkspaceId);
        }
        responseData = filteredSessions;
      } else if (url === '/chat/sessions' && method === 'post') {
        const body = getRequestData(config.data);
        const newSession = {
          id: 's' + (db.chatSessions.length + 1),
          title: body.title || 'New Session ' + (db.chatSessions.length + 1),
          workspaceId: body.workspaceId || 'w1',
          supabaseFileName: body.supabaseFileName || null,
          created: new Date().toISOString(),
        };
        db.chatSessions.push(newSession);
        db.chatMessages[newSession.id] = [];
        saveMockDB(db);
        responseData = newSession;
      } else if (url.startsWith('/chat/sessions/')) {
        const messagesParam = matchRoute('/chat/sessions/:id/messages', url);
        const sessionParam = matchRoute('/chat/sessions/:id', url);

        if (messagesParam && messagesParam.id) {
          const sessionId = messagesParam.id;
          if (method === 'get') {
            responseData = db.chatMessages[sessionId] || [];
          } else if (method === 'post') {
            const userMsg = getRequestData(config.data);
            userMsg.id = 'msg-' + Date.now();
            userMsg.timestamp = new Date().toISOString();

            if (!db.chatMessages[sessionId]) {
              db.chatMessages[sessionId] = [];
            }
            db.chatMessages[sessionId].push(userMsg);

            // AI dynamic response compiler based on user query keywords
            const query = userMsg.text.toLowerCase();
            let aiText = "I've analyzed your data.";
            let dashboard = null;

            if (query.includes('roi') || query.includes('campaign') || query.includes('revenue') || query.includes('q2')) {
              aiText = 'I have loaded the campaign performance metrics. You can view the dashboard breakdown below.';
              dashboard = {
                title: 'AI Generated Campaign Performance',
                kpis: [
                  { label: 'Total Revenue', value: 142000, unit: 'currency', change: 14.8 },
                  { label: 'Total Spend', value: 32000, unit: 'currency', change: -4.1 },
                  { label: 'ROI', value: 343, unit: 'percentage', change: 24.5 },
                  { label: 'CTR', value: 5.1, unit: 'percentage', change: 1.2 },
                ],
                charts: [
                  {
                    type: 'bar',
                    title: 'Revenue by Channel',
                    xKey: 'channel',
                    yKey: 'revenue',
                    data: [
                      { channel: 'Google Search', revenue: 62000 },
                      { channel: 'Facebook Feed', revenue: 45000 },
                      { channel: 'LinkedIn Mailer', revenue: 21000 },
                      { channel: 'Instagram Reels', revenue: 14000 },
                    ],
                  },
                  {
                    type: 'line',
                    title: 'Weekly Leads Trends',
                    xKey: 'week',
                    yKey: 'leads',
                    data: [
                      { week: 'Wk 1', leads: 80 },
                      { week: 'Wk 2', leads: 130 },
                      { week: 'Wk 3', leads: 110 },
                      { week: 'Wk 4', leads: 195 },
                    ],
                  },
                ],
                insights: [
                  'Google Search remains the anchor source, pulling 43.6% of the leads volume.',
                  'Instagram Reels conversions spiked by 32% since video formats updated.',
                ],
                follow_up_questions: [
                  'Show me TikTok spend metrics',
                  'Compare Google vs Instagram CTR',
                ],
              };
            } else if (query.includes('social') || query.includes('facebook') || query.includes('instagram')) {
              aiText = 'Here is the targeted social channel spend split.';
              dashboard = {
                title: 'Social Channels Spend Split',
                kpis: [
                  { label: 'Total Spend', value: 16800, unit: 'currency', change: 2.1 },
                  { label: 'Avg CPC', value: 1.12, unit: 'currency', change: -6.4 },
                  { label: 'Social Revenue', value: 48900, unit: 'currency', change: 11.2 },
                ],
                charts: [
                  {
                    type: 'pie',
                    title: 'Spend Allocation',
                    xKey: 'name',
                    yKey: 'value',
                    data: [
                      { name: 'Facebook', value: 8500 },
                      { name: 'Instagram', value: 5300 },
                      { name: 'TikTok', value: 3000 },
                    ],
                  },
                ],
                insights: [
                  'Facebook holds the majority of spend allocation but CPC on TikTok is 22% lower.',
                ],
                follow_up_questions: [
                  'Compare TikTok and Instagram ROI',
                  'Give me CTR for LinkedIn campaigns',
                ],
              };
            } else if (query.includes('customer') || query.includes('audience') || query.includes('segment')) {
              aiText = 'Retrieving our customer segmentation insights.';
              dashboard = {
                title: 'Audience Segments & Locations',
                kpis: [
                  { label: 'Total Customers', value: 8420, unit: 'number', change: 11.2 },
                  { label: 'ARPU', value: 172, unit: 'currency', change: 2.4 },
                ],
                charts: [
                  {
                    type: 'pie',
                    title: 'Segment Splits',
                    xKey: 'name',
                    yKey: 'value',
                    data: [
                      { name: 'Enterprise', value: 1200 },
                      { name: 'Mid-Market', value: 3400 },
                      { name: 'SMB', value: 3820 },
                    ],
                  },
                ],
                insights: [
                  'Mid-Market segments grew by 14.5% compared to the prior quarter.',
                ],
                follow_up_questions: [
                  'What is the SMB segment growth?',
                  'Compare ARPU of Enterprise vs SMB',
                ],
              };
            } else {
              aiText = "I can load and compile interactive dashboards. Try asking me to: \n- 'show me campaign revenue'\n- 'give me a breakdown of social channels'\n- 'display customer segmentation details'";
            }

            const aiMsg = {
              id: 'msg-' + (Date.now() + 1),
              sender: 'ai',
              text: aiText,
              timestamp: new Date().toISOString(),
              dashboard: dashboard || null,
            };

            db.chatMessages[sessionId].push(aiMsg);

            // Autogenerate session title if it was the first message
            if (db.chatMessages[sessionId].length === 2) {
              const sessionIndex = db.chatSessions.findIndex((s) => s.id === sessionId);
              if (sessionIndex !== -1) {
                // Shorten user message to create title
                const titleText = userMsg.text.length > 28 ? userMsg.text.slice(0, 25) + '...' : userMsg.text;
                db.chatSessions[sessionIndex].title = titleText;
              }
            }

            saveMockDB(db);
            responseData = aiMsg;
          }
        } else if (sessionParam && sessionParam.id) {
          const sessionId = sessionParam.id;
          if (method === 'delete') {
            const index = db.chatSessions.findIndex((s) => s.id === sessionId);
            if (index !== -1) {
              db.chatSessions.splice(index, 1);
              delete db.chatMessages[sessionId];
              saveMockDB(db);
              responseData = { message: 'Session deleted successfully' };
            } else {
              status = 404;
              responseData = { message: 'Session not found' };
            }
          } else if (method === 'put') {
            const index = db.chatSessions.findIndex((s) => s.id === sessionId);
            if (index !== -1) {
              const body = getRequestData(config.data);
              db.chatSessions[index] = {
                ...db.chatSessions[index],
                ...body,
              };
              saveMockDB(db);
              responseData = db.chatSessions[index];
            } else {
              status = 404;
              responseData = { message: 'Session not found' };
            }
          }
        }
      }

      // Check if response resolved
      if (responseData !== null) {
        return Promise.reject({
          isMock: true,
          data: responseData,
          status,
          config,
        });
      }
    } catch (err) {
      console.error('Mock server error', err);
      return Promise.reject({
        response: {
          data: { message: 'Internal mock server execution error' },
          status: 500,
          config,
        },
      });
    }

    return config;
  });
}

// Global Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    const resData = response.data;
    if (resData && (resData.success === false || (resData.statusCode && resData.statusCode >= 400))) {
      const errorMsg = resData.message || 'An error occurred';
      const error = new Error(errorMsg);
      error.config = response.config;
      error.response = {
        data: resData,
        status: resData.statusCode || 400,
        config: response.config,
        headers: response.headers
      };
      return Promise.reject(error);
    }
    return response;
  },
  async (error) => {
    // Check if it's a mocked response short-circuited from request interceptor
    if (error && error.isMock) {
      if (error.status === 200) {
        return { data: error.data, status: error.status, config: error.config, headers: {} };
      } else {
        return Promise.reject({
          response: { data: error.data, status: error.status, config: error.config, headers: {} },
        });
      }
    }

    const originalRequest = error.config;
    
    // Check if error status is 401 Unauthorized (indicates expired token) and we haven't retried yet
    const isAuthRoute = originalRequest?.url && (
      originalRequest.url.includes('/auth/login') ||
      originalRequest.url.includes('/auth/register') ||
      originalRequest.url.includes('/auth/forgot-password') ||
      originalRequest.url.includes('/auth/verify-otp') ||
      originalRequest.url.includes('/auth/reset-password') ||
      originalRequest.url.includes('/auth/verify-email') ||
      originalRequest.url.includes('/auth/refresh') ||
      originalRequest.url.includes('/auth/logout') ||
      originalRequest.url.includes('/auth/send-veriy-email') ||
      originalRequest.url.includes('/send-veriy-email')
    );

    const isPublicPage = typeof window !== 'undefined' && (
      window.location.pathname === '/login' ||
      window.location.pathname === '/register' ||
      window.location.pathname === '/forgot-password' ||
      window.location.pathname === '/verify-otp' ||
      window.location.pathname === '/reset-password'
    );

    if (error.response && error.response.status === 401 && !originalRequest?._retry && !isAuthRoute && !isPublicPage) {
      originalRequest._retry = true;
      try {
        let clientRefreshToken = '';
        const authStore = getAuthStorage();
        if (authStore) {
          try {
            const parsed = JSON.parse(authStore);
            clientRefreshToken = parsed?.state?.refreshToken || '';
          } catch (e) {
            console.error('Failed to parse auth storage for refresh token', e);
          }
        }

        if (!clientRefreshToken || clientRefreshToken.startsWith('mock-')) {
          removeAuthStorage();
          return Promise.reject(error);
        }

        // Run simulated token refresh API and pass the refresh token in request body
        const refreshResponse = await axiosInstance.post('/auth/refresh', { refreshToken: clientRefreshToken });
        
        // Handle backend returning ApiError wrapped inside 200 OK
        if (refreshResponse.data && refreshResponse.data.statusCode && refreshResponse.data.statusCode !== 200) {
          throw new Error(refreshResponse.data.message || 'Refresh token validation failed.');
        }

        const dataObj = refreshResponse.data?.data || refreshResponse.data;
        const { accessToken, refreshToken } = dataObj || {};
        
        if (!accessToken) {
          throw new Error('Refresh response does not contain a valid accessToken.');
        }

        // Update store and storage
        if (authStore) {
          try {
            const parsed = JSON.parse(authStore);
            parsed.state.accessToken = accessToken;
            parsed.state.refreshToken = refreshToken || parsed.state.refreshToken;
            setAuthStorage(JSON.stringify(parsed));
          } catch (e) {
            console.error('Failed to update tokens in storage', e);
          }
        }
        
        // Retry original request with new token
        originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh token expired/failed, force logout
        removeAuthStorage();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        toast.error('Session expired. Please log in again.');
        return Promise.reject(refreshError);
      }
    }

    // Capture and display API errors in toast notifications
    const isWorkspacesRoute = originalRequest?.url && (
      originalRequest.url.endsWith('/workspaces') ||
      originalRequest.url.includes('/users/')
    );

    if (!isWorkspacesRoute) {
      const responseData = error.response?.data;
      const errorMessage = 
        (typeof responseData === 'string' ? responseData : null) ||
        responseData?.message ||
        responseData?.detail ||
        responseData?.error ||
        responseData?.msg ||
        (Array.isArray(responseData?.details) ? responseData.details.map(d => d.message || d.msg || JSON.stringify(d)).join(', ') : null) ||
        error.message ||
        'A network error occurred. Please try again.';
      toast.error(errorMessage);
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
export { USE_MOCK };
