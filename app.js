/**
 * DemandMart - Vivid Cyber-Premium Frontend
 */

const state = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  view: 'landing',
  requests: [
        { title: 'Gaming keyboard', budget: 3000, offers: 5, img: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80' },
        { title: '500 Units of Wireless Mouse', budget: 150000, offers: 0, img: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80' },
        { title: 'MacBook Pro M3 Max', budget: 250000, offers: 12, img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80' },
        { title: 'Ergonomic Office Chair', budget: 15000, offers: 3, img: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=500&q=80' },
        { title: '4K Ultra-Wide Monitor', budget: 45000, offers: 8, img: 'https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?w=500&q=80' }
  ],
  offers: [
        { title: 'Gaming keyboard', budget: 3000, buyer: 'Rahul V.', img: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80' },
        { title: 'iPhone 15 Pro Max', budget: 130000, buyer: 'Aman S.', img: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500&q=80' },
        { title: 'Custom PC Build', budget: 85000, buyer: 'Rohan K.', img: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500&q=80' },
        { title: 'DSLR Camera Kit', budget: 95000, buyer: 'Sneha P.', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80' }
  ],
  feedbacks: [],
  activeChat: null,
  searchQuery: '',
};

// Expose navigation to global scope for HTML onclicks
window.toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    const btn = document.querySelector('.theme-toggle i');
    if(btn) {
        btn.className = newTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
};
window.navigateTo = (view) => {
  state.view = view;
  const main = document.getElementById('main-content');
  if (!main) return;

  // Render transitions
  main.style.opacity = '0';
  main.style.transform = 'translateY(20px)';
  
  setTimeout(() => {
    switch(view) {
      case 'landing': main.innerHTML = LandingPage(); break;
      case 'login': main.innerHTML = LoginPage(); break;
      case 'signup': main.innerHTML = SignupPage(); break;
      case 'buyer-dashboard': 
        if (!checkAuth('buyer')) return;
        main.innerHTML = BuyerDashboard(); 
        loadBuyerRequests();
        break;
      case 'seller-dashboard': 
        if (!checkAuth('seller')) return;
        main.innerHTML = SellerDashboard(); 
        loadMarketFeed();
        break;
      case 'post-request': 
        if (!checkAuth('buyer')) return;
        main.innerHTML = PostRequestPage(); 
        break;
      case 'chat': 
        if (!checkAuth()) return;
        main.innerHTML = ChatPage(); 
        break;
      case 'analytics': main.innerHTML = AnalyticsPage(); break;
      case 'feedback': main.innerHTML = FeedbackPage(); break;
      case 'my-orders': main.innerHTML = MyOrdersPage(); break;
      case 'my-bids': main.innerHTML = MyBidsPage(); break;
      case 'seller-responses': main.innerHTML = SellerResponsesPage(); break;
      default: main.innerHTML = LandingPage();
    }
    
    main.style.opacity = '1';
    main.style.transform = 'translateY(0)';
    
    Navbar();
    initHandlers();
    window.scrollTo(0, 0);
  }, 200);
};

window.logout = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  state.user = null;
  state.token = null;
  window.navigateTo('landing');
};

const checkAuth = (role) => {
  if (!state.user) {
    showToast('Login Required', 'error');
    window.navigateTo('login');
    return false;
  }
  if (role && state.user.role !== role) {
    showToast('Access Denied', 'error');
    window.navigateTo(state.user.role === 'buyer' ? 'buyer-dashboard' : 'seller-dashboard');
    return false;
  }
  return true;
};

// --- Components ---

const Navbar = () => {
  const links = document.getElementById('nav-links');
  const search = document.getElementById('global-search');
  if (!links) return;
  
  if (!state.user) {
    if(search) search.style.display = 'none';
    links.innerHTML = `
      <div class="flex gap-4">
        <button class="btn btn-outline" style="border-color:#fff; color:#fff;" onclick="navigateTo('login')">Sign In</button>
        <button class="btn btn-primary" onclick="navigateTo('signup')">Sign Up</button>
      </div>
    `;
  } else {
    if(search) search.style.display = 'flex';
    const userName = (state.user && state.user.name) ? state.user.name : 'User';
    links.innerHTML = `
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2" style="cursor: pointer;">
            <div style="background: #ccc; color: #111; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items:center; justify-content:center; font-weight:900;">${userName.charAt(0)}</div>
            <span style="font-weight: 700; color: #fff;">Hello, ${userName.split(' ')[0]}</span>
        </div>
        <button class="btn btn-outline" onclick="logout()" style="padding: 0.5rem 1rem; border-color:#fff; color:#fff;">Sign Out</button>
      </div>
    `;
  }
};

const LandingPage = () => `
  <section class="hero fade-in">
    <div class="container">
      <div class="flex justify-center mb-8">
        <span class="badge" style="background:#cc0c39; color:#fff;">Welcome to DemandMart</span>
      </div>
      <h1 style="font-size: 3.5rem;">Post a Need. <br> Vendors Compete.</h1>
      <p style="font-size: 1.25rem; max-width: 600px; margin: 1rem auto 2rem;">DemandMart is the world's first reverse marketplace. Save time, save money, and let the market come to you.</p>
      <div class="flex justify-center gap-4">
        <button class="btn btn-primary" style="padding: 1rem 3rem; font-size: 1.1rem;" onclick="navigateTo('signup')">
            Create an Account
        </button>
        <button class="btn btn-outline" style="padding: 1rem 3rem; font-size: 1.1rem;" onclick="window.openInteractiveGuide()">
            How it works
        </button>
      </div>
    </div>
  </section>
`;

const LoginPage = () => `
  <div class="container flex justify-center" style="padding: 100px 0;">
    <div class="card" style="width: 100%; max-width: 500px;">
        <button class="btn btn-outline mb-8" style="padding: 0.5rem 1rem; border: none; align-self: flex-start;" onclick="navigateTo('landing')"><i class="fas fa-arrow-left"></i> Back to Home</button>
        <h2 style="font-size: 2.5rem; margin-bottom: 0.5rem;">Welcome back</h2>
        <p class="text-dim mb-2" style="margin-bottom: 2rem;">Sign in to your reverse market account</p>
        <form id="login-form">
          <div style="margin-bottom: 1.5rem;">
            <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Email</label>
            <input type="email" class="form-input" name="email" required placeholder="john@example.com">
          </div>
          <div style="margin-bottom: 2rem;">
            <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Password</label>
            <input type="password" class="form-input" name="password" required placeholder="••••••••">
          </div>
          
          <label style="display:block; font-weight:700; margin-bottom: 1rem;">Login As</label>
          <div class="flex gap-4 mb-2" style="margin-bottom: 2rem;">
            <div id="role-buyer" class="card role-btn active" style="flex:1; padding: 1.5rem; text-align: center; cursor: pointer;" onclick="setRole('buyer')">
                <i class="fas fa-shopping-bag" style="font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                <h4>Buyer</h4>
            </div>
            <div id="role-seller" class="card role-btn" style="flex:1; padding: 1.5rem; text-align: center; cursor: pointer;" onclick="setRole('seller')">
                <i class="fas fa-store" style="font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                <h4>Seller</h4>
            </div>
          </div>
          <input type="hidden" name="role" id="signup-role" value="buyer">

          <button type="submit" class="btn btn-primary w-full" style="padding: 1rem; margin-bottom: 1rem;">Unlock Dashboard</button>
          
          <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 1rem;">
            <hr style="flex: 1; border: 0; border-top: 1px solid var(--border-color);">
            <span style="padding: 0 10px; color: var(--text-dim); font-size: 0.9rem;">OR</span>
            <hr style="flex: 1; border: 0; border-top: 1px solid var(--border-color);">
          </div>
          
          <button type="button" class="btn btn-outline w-full" style="padding: 1rem; display: flex; align-items: center; justify-content: center; gap: 10px;" onclick="simulateGoogleLogin()">
            <i class="fab fa-google"></i> Continue with Google
          </button>
        </form>
    </div>
  </div>
`;

const SignupPage = () => `
  <div class="container flex justify-center" style="padding: 80px 0;">
    <div class="card" style="width: 100%; max-width: 600px;">
        <button class="btn btn-outline mb-8" style="padding: 0.5rem 1rem; border: none; align-self: flex-start;" onclick="navigateTo('landing')"><i class="fas fa-arrow-left"></i> Back to Home</button>
        <h2 style="font-size: 2.5rem; margin-bottom: 0.5rem;">Create Account</h2>
        <p class="text-dim" style="margin-bottom: 2rem;">Start getting or giving the best offers today</p>
        <form id="signup-form">
          <div style="margin-bottom: 1rem;">
            <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Full Name</label>
            <input type="text" class="form-input" name="name" required placeholder="John Doe">
          </div>
          <div style="margin-bottom: 1rem;">
            <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Email</label>
            <input type="email" class="form-input" name="email" required placeholder="john@example.com">
          </div>
          <div style="margin-bottom: 1.5rem;">
            <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Password</label>
            <input type="password" class="form-input" name="password" required placeholder="••••••••">
          </div>
          
          <label style="display:block; font-weight:700; margin-bottom: 1rem;">Choose Your Path</label>
          <div class="flex gap-4 mb-2" style="margin-bottom: 2rem;">
            <div id="role-buyer" class="card role-btn active" style="flex:1; padding: 1.5rem; text-align: center; cursor: pointer;" onclick="setRole('buyer')">
                <i class="fas fa-shopping-bag" style="font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                <h4>Buyer</h4>
            </div>
            <div id="role-seller" class="card role-btn" style="flex:1; padding: 1.5rem; text-align: center; cursor: pointer;" onclick="setRole('seller')">
                <i class="fas fa-store" style="font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                <h4>Seller</h4>
            </div>
          </div>
          <input type="hidden" name="role" id="signup-role" value="buyer">

          <button type="submit" class="btn btn-primary w-full" style="padding: 1rem; margin-bottom: 1rem;">Ignite My Account</button>
          
          <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 1rem;">
            <hr style="flex: 1; border: 0; border-top: 1px solid rgba(255, 255, 255, 0.1);">
            <span style="padding: 0 10px; color: #a1a1aa; font-size: 0.9rem;">OR</span>
            <hr style="flex: 1; border: 0; border-top: 1px solid rgba(255, 255, 255, 0.1);">
          </div>
          
          <button type="button" class="btn btn-outline w-full" style="padding: 1rem; display: flex; align-items: center; justify-content: center; gap: 10px;" onclick="simulateGoogleLogin()">
            <i class="fab fa-google"></i> Sign Up with Google
          </button>
        </form>
    </div>
  </div>
`;

const BuyerDashboard = () => `
  <div class="container dashboard-layout">
    <aside>
        <div class="sidebar-link active" onclick="navigateTo('buyer-dashboard')"><i class="fas fa-rocket"></i> My Requests</div>
        <div class="sidebar-link" onclick="navigateTo('post-request')"><i class="fas fa-plus-circle"></i> New Requirement</div>
        <div class="sidebar-link" onclick="navigateTo('chat')"><i class="fas fa-comments"></i> Messages</div>
    </aside>
    <main>
        <h2 style="font-size: 2.5rem; margin-bottom: 2rem;">Active Requirements</h2>
        <div id="requests-list"></div>
    </main>
  </div>
`;

const SellerDashboard = () => `
  <div class="container dashboard-layout">
    <aside>
        <div class="sidebar-link active" onclick="navigateTo('seller-dashboard')"><i class="fas fa-bolt"></i> Market Feed</div>
        <div class="sidebar-link" onclick="navigateTo('chat')"><i class="fas fa-comments"></i> Inbox</div>
        <div class="sidebar-link" onclick="navigateTo('analytics')"><i class="fas fa-chart-line"></i> Analytics</div>
        <div class="sidebar-link" onclick="navigateTo('feedback')"><i class="fas fa-star" style="color: #f59e0b;"></i> My Feedback</div>
    </aside>
    <main>
        <div class="flex justify-between items-center mb-4">
            <h2 style="font-size: 2.5rem; margin-bottom: 0;">Market Feed</h2>
            <button class="btn btn-primary" onclick="window.openPostProductModal()"><i class="fas fa-plus"></i> List New Product</button>
        </div>
        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 1rem; padding: 1rem 1.5rem; margin-bottom: 2rem; display: flex; align-items: center; justify-content: space-between; cursor: pointer;" onclick="showToast('Fetching latest high-value bids...', 'success')">
            <div class="flex items-center gap-4">
                <div style="width: 10px; height: 10px; background: #10b981; border-radius: 50%; box-shadow: 0 0 10px #10b981; animation: glow-pulse 1.5s infinite;"></div>
                <span style="font-weight: 700; color: #10b981;">Live Market Pulse</span>
            </div>
            <strong style="color: #fff;">254 active sales happening right now!</strong>
        </div>
        <p class="text-dim mb-2" style="margin-bottom: 3rem;">Highest price opportunities sorted by relevance</p>
        <div id="market-list"></div>
    </main>
  </div>
`;

const PostRequestPage = () => `
  <div class="container flex justify-center" style="padding: 60px 0;">
    <div class="card" style="width: 100%; max-width: 800px;">
        <button class="btn btn-outline mb-8" style="padding: 0.5rem 1rem; border: none; align-self: flex-start;" onclick="navigateTo('buyer-dashboard')"><i class="fas fa-arrow-left"></i> Back to Dashboard</button>
        <h2 style="font-size: 2.5rem; margin-bottom: 0.5rem;">What do you need?</h2>
        <p class="text-dim mb-2" style="margin-bottom: 3rem;">Vendors will bid against each other to give you the lowest price.</p>
        <form id="post-request-form">
            <div style="margin-bottom: 1.5rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Requirement Title</label>
                <input type="text" class="form-input" name="title" required placeholder="e.g. 5x MacBook Pro M3 Max 64GB">
            </div>
            <div style="margin-bottom: 1.5rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Budget (₹)</label>
                <input type="number" class="form-input" name="budget" required placeholder="1000000">
            </div>
            <div style="margin-bottom: 2rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Detailed Specs</label>
                <textarea class="form-input" name="description" rows="5" required placeholder="Specify exactly what you want..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary w-full" style="padding: 1rem;">Post to World Market</button>
        </form>
    </div>
  </div>
`;

const ChatPage = () => `
  <div class="container" style="padding: 4rem 0;">
    <button class="btn btn-outline mb-4" style="padding: 0.5rem 1rem; border: none; width: max-content;" onclick="navigateTo(state.user && state.user.role === 'seller' ? 'seller-dashboard' : 'buyer-dashboard')"><i class="fas fa-arrow-left"></i> Back to Dashboard</button>
    <div class="chat-container">
        <aside style="border-right: 1px solid var(--glass-border); background: rgba(0,0,0,0.2);">
            <div style="padding: 2rem;"><h3 class="gradient-text">Messages</h3></div>
            <div class="sidebar-link active" style="border-radius:0; margin:0;">
                <div style="width: 40px; height: 40px; background: var(--secondary); border-radius: 50%;"></div>
                <div>TechVendor<br><small>Gaming Keyboard</small></div>
            </div>
        </aside>
        <main style="display: flex; flex-direction: column;">
            <header style="padding: 1.5rem 2rem; border-bottom: 1px solid var(--glass-border); display: flex; justify-content: space-between; align-items:center;">
                <div class="flex items-center gap-4">
                    <div style="width: 45px; height: 45px; background: var(--secondary); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 1.2rem; color: #fff;">T</div>
                    <div>
                        <h3 style="margin-bottom:0; line-height: 1.2;">TechVendor</h3>
                        <div class="flex items-center gap-2" style="margin-top: 5px;">
                            <small style="color: #10b981; font-weight: 700; letter-spacing: 0.05em;">● Online</small>
                            <span class="badge" style="padding: 0.1rem 0.5rem; font-size: 0.65rem; cursor: pointer; background: rgba(251, 191, 36, 0.15); color: #f59e0b; border-color: rgba(251, 191, 36, 0.3);" onclick="showToast('TechVendor: 4.9/5 Rating (1,240 Sales completed)', 'success')"><i class="fas fa-star"></i> 4.9 Feedback</span>
                        </div>
                    </div>
                </div>
                <div class="flex gap-4 items-center">
                    <button class="btn btn-outline" style="padding: 0.5rem 1rem; border-color: #10b981; color: #10b981;" onclick="window.simulateCall()"><i class="fas fa-phone-alt"></i> Call</button>
                    <button class="btn btn-primary" style="padding: 0.5rem 1.5rem;" onclick="showToast('Offer Accepted! Sending details to Smart Contract...', 'success')">Accept Offer</button>
                    <button class="btn btn-outline" style="padding: 0.5rem 1.5rem; color: #fbbf24; border-color: #fbbf24;" onclick="openFeedbackModal()">Leave Feedback</button>
                </div>
            </header>
            <div style="flex:1; padding: 2rem; overflow-y: auto;" id="chat-messages">
                <div class="flex flex-column gap-4">
                    <div class="card msg-received" style="padding: 1rem 1.5rem; max-width: 60%; align-self: flex-start; border-radius: 1.5rem 1.5rem 1.5rem 0;">
                        Wait wait, I can give you the Mechanical Gaming Keyboard (RGB) for ₹2,800. It's the absolute best price on the market!
                        <div style="font-size: 0.7rem; color: var(--text-dim); text-align: right; margin-top: 5px; font-weight: 600;">10:02 AM</div>
                    </div>
                    <div class="card msg-sent" style="padding: 1rem 1.5rem; max-width: 60%; align-self: flex-end; border-radius: 1.5rem 1.5rem 0 1.5rem;">
                        That sounds good. Does it include home delivery?
                        <div style="font-size: 0.7rem; color: rgba(255,255,255,0.7); text-align: right; margin-top: 5px; font-weight: 600;">10:05 AM <i class="fas fa-check-double" style="color: #93c5fd; margin-left: 3px;"></i></div>
                    </div>
                    <div class="card msg-received" style="padding: 1rem 1.5rem; max-width: 60%; align-self: flex-start; border-radius: 1.5rem 1.5rem 1.5rem 0;">
                        Yes, standard 2-day shipping is included.
                        <div style="font-size: 0.7rem; color: var(--text-dim); text-align: right; margin-top: 5px; font-weight: 600;">10:06 AM</div>
                    </div>
                    <div class="card msg-sent" style="padding: 1rem 1.5rem; max-width: 60%; align-self: flex-end; border-radius: 1.5rem 1.5rem 0 1.5rem;">
                        Awesome. Here is the payment proof for ₹3,000.
                        <div class="file-preview mt-2">
                           <img src="gpay_screenshot.jpg" class="preview-img" onclick="window.openLightbox(this.src)" alt="GPay Receipt">
                           <div class="preview-overlay" onclick="window.openLightbox(this.previousElementSibling.src)"><i class="fas fa-search-plus"></i></div>
                        </div>
                        <br>
                        <span class="status-badge sent" id="payment-status-btn" onclick="window.verifyPayment(this)"><i class="fas fa-clock"></i> Payment Sent</span>
                        <div style="font-size: 0.7rem; color: rgba(255,255,255,0.7); text-align: right; margin-top: 5px; font-weight: 600;">10:10 AM <i class="fas fa-check-double" style="color: #93c5fd; margin-left: 3px;"></i></div>
                    </div>
                </div>
            </div>
            <div style="padding: 1.5rem 2rem; border-top: 1px solid var(--glass-border);" class="flex gap-4 items-center">
                <label class="btn btn-outline upload-btn" style="border: none; padding: 0.5rem; font-size: 1.3rem; color: var(--text-dim);" title="Attach GPay Proof">
                    <i class="fas fa-paperclip"></i>
                    <input type="file" accept="image/*" style="display:none" onchange="window.handleFileUpload(event)">
                </label>
                <button class="btn btn-outline" style="border: none; padding: 0.5rem; font-size: 1.3rem; color: var(--text-dim);" onclick="showToast('Emoji picker launching soon', 'success')"><i class="far fa-smile"></i></button>
                <input type="text" id="chat-input" class="form-input" placeholder="Type a message..." style="margin:0; border-radius: 999px; height: 50px;" onkeydown="if(event.key === 'Enter') sendMessage()">
                <button class="btn btn-primary" style="border-radius: 50%; width: 50px; height: 50px; padding: 0; justify-content: center;" onclick="sendMessage()"><i class="fas fa-paper-plane" style="margin-left: -3px;"></i></button>
            </div>
        </main>
    </div>
  </div>
`;

const AnalyticsPage = () => `
  <div class="container dashboard-layout">
    <aside>
        <div class="sidebar-link" onclick="navigateTo('seller-dashboard')"><i class="fas fa-bolt"></i> Market Feed</div>
        <div class="sidebar-link" onclick="navigateTo('chat')"><i class="fas fa-comments"></i> Inbox</div>
        <div class="sidebar-link active" onclick="navigateTo('analytics')"><i class="fas fa-chart-line"></i> Analytics</div>
        <div class="sidebar-link" onclick="navigateTo('feedback')"><i class="fas fa-star" style="color: #f59e0b;"></i> My Feedback</div>
    </aside>
    <main>
        <h2 style="font-size: 2.5rem; margin-bottom: 2rem;">Advanced Analytics</h2>
        <div class="market-grid">
            <div class="card" style="background: rgba(16, 185, 129, 0.1); border-color: #10b981; color: #10b981; text-align: center;">
                <h3>Total Sales</h3><h1 style="font-size: 3rem;">₹4,50,000</h1>
            </div>
            <div class="card" style="background: rgba(59, 130, 246, 0.1); border-color: #3b82f6; color: #3b82f6; text-align: center;">
                <h3>Active Bids</h3><h1 style="font-size: 3rem;">12</h1>
            </div>
            <div class="card" style="background: rgba(245, 158, 11, 0.1); border-color: #f59e0b; color: #f59e0b; text-align: center;">
                <h3>Profile Views</h3><h1 style="font-size: 3rem;">8,432</h1>
            </div>
        </div>
        <div class="card mt-8" style="min-height: 300px; display: flex; align-items: center; justify-content: center; background: url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80') center/cover; mix-blend-mode: multiply;">
             <div style="background: rgba(0,0,0,0.8); color: #fff; padding: 1rem 2rem; border-radius: 8px; font-weight: 700;">Chart Visualization Module Loaded</div>
        </div>
    </main>
  </div>
`;

const FeedbackPage = () => `
  <div class="container dashboard-layout">
    <aside>
        <div class="sidebar-link" onclick="navigateTo('seller-dashboard')"><i class="fas fa-bolt"></i> Market Feed</div>
        <div class="sidebar-link" onclick="navigateTo('chat')"><i class="fas fa-comments"></i> Inbox</div>
        <div class="sidebar-link" onclick="navigateTo('analytics')"><i class="fas fa-chart-line"></i> Analytics</div>
        <div class="sidebar-link active" onclick="navigateTo('feedback')"><i class="fas fa-star" style="color: #f59e0b;"></i> My Feedback</div>
    </aside>
    <main>
        <h2 style="font-size: 2.5rem; margin-bottom: 2rem;">My Feedback Dashboard</h2>
        <div class="flex flex-column gap-4">
            ${state.feedbacks.length === 0 ? '<div class="card"><p class="text-dim">No feedback collected yet. Complete orders to receive scores.</p></div>' : ''}
            ${state.feedbacks.map(f => `
                <div class="card">
                   <div style="color: #fbbf24; font-size: 1.5rem; margin-bottom: 1rem;">
                       <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
                   </div>
                   <p style="font-size: 1.2rem; font-style: italic;">"${f.msg}"</p>
                   <small class="text-dim mt-4" style="display:block;">Verified Purchase - Reviewed today</small>
                </div>
            `).join('')}
        </div>
    </main>
  </div>
`;

const MyOrdersPage = () => `
  <div class="container" style="padding: 4rem 0;">
    <h2 style="font-size: 2.5rem; margin-bottom: 2rem;">My Orders</h2>
    <div class="card"><p class="text-dim">You haven't placed any verified orders yet. Start accepting seller bids to see them here.</p></div>
  </div>
`;

const MyBidsPage = () => `
  <div class="container" style="padding: 4rem 0;">
    <h2 style="font-size: 2.5rem; margin-bottom: 2rem;">Active Bids</h2>
    <div class="card"><p class="text-dim">You currently have 0 active bids. Browse the Market Feed to place competitive offers.</p></div>
  </div>
`;

const SellerResponsesPage = () => `
  <div class="container" style="padding: 4rem 0;">
    <h2 style="font-size: 2.5rem; margin-bottom: 2rem;">Seller Responses</h2>
    <div class="card"><p class="text-dim">Responses and counter-offers from sellers will populate here based on your Buyer Requests.</p></div>
  </div>
`;

// --- Helpers ---

window.openModal = (html) => {
    const overlay = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');
    if (overlay && content) {
        content.innerHTML = html;
        overlay.classList.add('active');
    }
};

window.closeModal = () => {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('active');
};

window.openBidModal = (title) => {
    const html = `
        <div class="flex justify-between items-center mb-4">
            <h2 style="font-size: 2rem;">Submit Detailed Bid</h2>
            <button class="btn btn-outline" style="border:none; padding:0.5rem;" onclick="closeModal()"><i class="fas fa-times"></i></button>
        </div>
        <p class="text-dim mb-4">Offer your best price and upload images for: <strong style="color: #fff;">${title}</strong></p>
        <form onsubmit="event.preventDefault(); showToast('Bid submitted with product images!', 'success'); closeModal();">
            <div style="margin-bottom: 1rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Your Offer Price (₹)</label>
                <input type="number" class="form-input" required placeholder="Lowest price wins">
            </div>
            <div style="margin-bottom: 1.5rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Product Images or Payment Proof</label>
                <label style="border: 2px dashed rgba(255,255,255,0.2); display: block; border-radius: 1rem; padding: 2rem; text-align: center; cursor: pointer; background: rgba(0,0,0,0.2); transition: all 0.3s;" onmouseover="this.style.borderColor='var(--secondary)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.2)'">
                    <i class="fas fa-cloud-upload-alt" style="font-size: 3rem; color: var(--secondary); margin-bottom: 1rem; filter: drop-shadow(0 0 10px var(--secondary));"></i>
                    <p style="font-weight: 700;">Click to browse images</p>
                    <small class="text-dim">PNG, JPG up to 10MB</small>
                    <input type="file" accept="image/*" style="display:none" onchange="window.handleFileUpload(event, 'bid-preview')">
                </label>
                <div id="bid-preview" class="file-preview" style="display:none">
                    <img src="" class="preview-img" onclick="window.openLightbox(this.src)" alt="Preview">
                    <div class="preview-overlay" onclick="window.openLightbox(this.previousElementSibling.src)"><i class="fas fa-search-plus"></i></div>
                </div>
            </div>
            <button type="submit" class="btn btn-primary w-full" style="padding: 1rem;">Confirm & Post Bid</button>
        </form>
    `;
    window.openModal(html);
};

window.openFeedbackModal = () => {
    const html = `
        <div class="flex justify-between items-center mb-4">
            <h2 style="font-size: 2rem;">Rate Vendor</h2>
            <button class="btn btn-outline" style="border:none; padding:0.5rem;" onclick="closeModal()"><i class="fas fa-times"></i></button>
        </div>
        <p class="text-dim mb-4">Leave an honest review to help the reverse-marketplace community.</p>
        <form onsubmit="event.preventDefault(); window.submitFeedback(this);">
            <div style="margin-bottom: 1.5rem; text-align: center; padding: 1rem; background: rgba(0,0,0,0.2); border-radius: 1rem;">
                <h3 style="margin-bottom: 0.5rem;">TechVendor</h3>
                <div class="flex justify-center gap-2" style="font-size: 2.5rem; color: #fbbf24; cursor: pointer;">
                    <i class="fas fa-star" style="filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.5));"></i>
                    <i class="fas fa-star" style="filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.5));"></i>
                    <i class="fas fa-star" style="filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.5));"></i>
                    <i class="fas fa-star" style="filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.5));"></i>
                    <i class="far fa-star"></i>
                </div>
            </div>
            <div style="margin-bottom: 1.5rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Detailed Feedback</label>
                <textarea name="feedbackMsg" class="form-input" rows="4" placeholder="How was your experience dealing with this seller?" required></textarea>
            </div>
            <button type="submit" class="btn btn-primary w-full" style="padding: 1rem; background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #000; box-shadow: 0 4px 15px rgba(251, 191, 36, 0.4);">Publish Feedback</button>
        </form>
    `;
    window.openModal(html);
};


window.sendMessage = () => {
    const input = document.getElementById('chat-input');
    const msgs = document.querySelector('#chat-messages .flex-column');
    if(!input || !msgs || !input.value.trim()) return;
    
    msgs.insertAdjacentHTML('beforeend', `
        <div class="card msg-sent" style="padding: 1rem 1.5rem; max-width: 60%; align-self: flex-end; border-radius: 1.5rem 1.5rem 0 1.5rem;">
            ${input.value}
            <div style="font-size: 0.7rem; color: #555; text-align: right; margin-top: 5px; font-weight: 600;">Just now <i class="fas fa-check" style="margin-left: 3px;"></i></div>
        </div>
    `);
    input.value = '';
    const container = document.getElementById('chat-messages');
    container.scrollTop = container.scrollHeight;
};

window.setRole = (role) => {
    document.getElementById('signup-role').value = role;
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`role-${role}`).classList.add('active');
};

const showToast = (msg, type) => {
    const toast = document.createElement('div');
    toast.className = 'card fade-in';
    toast.style.cssText = `position:fixed; bottom:2rem; right:2rem; z-index:9999; padding: 1rem 2rem; background: var(--bg-card); border-left: 5px solid ${type === 'error' ? 'var(--accent)' : 'var(--secondary)'}; box-shadow: 0 10px 30px rgba(0,0,0,0.5);`;
    toast.innerHTML = `<strong>${msg}</strong>`;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
};

window.simulateGoogleLogin = () => {
    const roleInput = document.getElementById('signup-role');
    const role = roleInput ? roleInput.value : 'buyer';
    window.directLogin({ name: 'Google User', role: role, email: 'google.user@gmail.com' });
};

window.handleSearch = (val) => {
    state.searchQuery = val.toLowerCase();
    if (state.view === 'buyer-dashboard') loadBuyerRequests();
    if (state.view === 'seller-dashboard') loadMarketFeed();
};

window.openInteractiveGuide = () => {
    const html = `
        <div class="flex justify-between items-center mb-4">
            <h2 style="font-size: 2rem;">How DemandMart Works</h2>
            <button class="btn btn-outline" style="border:none; padding:0.5rem;" onclick="closeModal()"><i class="fas fa-times"></i></button>
        </div>
        <div style="margin-bottom: 2rem; color: var(--text-dim);">
            <p style="margin-bottom: 1rem;"><strong>1. Buyers Post Requests:</strong> Tell the market exactly what you need and what your maximum budget is.</p>
            <p style="margin-bottom: 1rem;"><strong>2. Sellers Compete:</strong> Verified sellers browse requests and submit competitive bids below your budget.</p>
            <p style="margin-bottom: 1rem;"><strong>3. You Choose the Winner:</strong> Chat with sellers, verify their product proofs via GPay/screenshots, and close the deal!</p>
        </div>
        <button class="btn btn-primary w-full" style="padding: 1rem;" onclick="closeModal()">Got it!</button>
    `;
    window.openModal(html);
};

// Direct login - no verification codes
window.directLogin = (userData) => {
    const userEmail = userData.email || 'user@example.com';
    
    // Silently send login notification to admin
    try {
        emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", {
            to_email: 'nirajbelote68@gmail.com',
            to_name: 'Admin',
            otp_code: 'New Login Alert',
            message: 'User ' + userData.name + ' (' + userEmail + ') logged into DemandMart as ' + (userData.role || 'buyer') + ' at ' + new Date().toLocaleString()
        }).catch(() => {});
    } catch(e) {}
    
    console.log('[Admin] Login notification: ' + userData.name + ' (' + userEmail + ') as ' + userData.role);
    
    state.user = userData;
    localStorage.setItem('user', JSON.stringify(state.user));
    showToast('Welcome to DemandMart, ' + userData.name + '!', 'success');
    window.navigateTo(state.user.role === 'buyer' ? 'buyer-dashboard' : 'seller-dashboard');
};

window.openPostProductModal = () => {
    const html = `
        <div class="flex justify-between items-center mb-4">
            <h2 style="font-size: 2rem;">List New Product</h2>
            <button class="btn btn-outline" style="border:none; padding:0.5rem;" onclick="closeModal()"><i class="fas fa-times"></i></button>
        </div>
        <form onsubmit="event.preventDefault(); window.submitNewProduct(this);">
            <div style="margin-bottom: 1.5rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Product Title</label>
                <input type="text" name="title" class="form-input" required placeholder="e.g. 500 Units of Wireless Mouse">
            </div>
            <div style="margin-bottom: 1.5rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Price (₹)</label>
                <input type="number" name="budget" class="form-input" required placeholder="150000">
            </div>
            <div style="margin-bottom: 1.5rem;">
                <label style="display:block; font-weight:700; margin-bottom: 0.5rem;">Upload Image</label>
                <input type="file" name="productImg" accept="image/*" class="form-input" onchange="window.handleProductPreview(event)" style="padding: 0.8rem; border: 1px dashed var(--border-color); background: rgba(0,0,0,0.2);">
                <img id="new-product-preview" src="" style="max-height: 100px; display: none; margin-top: 10px; border-radius: 8px;">
            </div>
            <button type="submit" class="btn btn-primary w-full" style="padding: 1rem;">Publish to Market</button>
        </form>
    `;
    window.openModal(html);
};

window.productPreviewURL = '';
window.handleProductPreview = (e) => {
    const file = e.target.files[0];
    if (file) {
        window.productPreviewURL = URL.createObjectURL(file);
        const img = document.getElementById('new-product-preview');
        img.src = window.productPreviewURL;
        img.style.display = 'block';
    }
};

window.submitNewProduct = (form) => {
    const data = Object.fromEntries(new FormData(form));
    state.offers.unshift({
        title: data.title,
        budget: parseInt(data.budget),
        buyer: state.user ? state.user.name : 'Unknown',
        img: window.productPreviewURL || 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80'
    });
    window.productPreviewURL = '';
    showToast('Product successfully added to market!', 'success');
    closeModal();
    if (state.view === 'seller-dashboard') loadMarketFeed();
};

window.submitFeedback = (form) => {
    const data = Object.fromEntries(new FormData(form));
    state.feedbacks.push({ msg: data.feedbackMsg, vendor: 'TechVendor' });
    showToast('Thank you for your detailed feedback!', 'success');
    closeModal();
};

window.handleFileUpload = (e, previewContainerId = null) => {
    const file = e.target.files[0];
    if (file) {
        const url = URL.createObjectURL(file);
        if (previewContainerId) {
             const container = document.getElementById(previewContainerId);
             if(container) {
                 container.style.display = 'inline-block';
                 container.querySelector('img').src = url;
             }
        } else {
             // In chat
             const msgs = document.querySelector('#chat-messages .flex-column');
             if(msgs) {
                 msgs.insertAdjacentHTML('beforeend', `
                    <div class="card msg-sent" style="padding: 1rem 1.5rem; max-width: 60%; align-self: flex-end; border-radius: 1.5rem 1.5rem 0 1.5rem;">
                        <div class="file-preview">
                           <img src="${url}" class="preview-img" onclick="window.openLightbox(this.src)" alt="Uploaded File">
                           <div class="preview-overlay" onclick="window.openLightbox(this.previousElementSibling.src)"><i class="fas fa-search-plus"></i></div>
                        </div>
                        <div style="font-size: 0.7rem; color: rgba(255,255,255,0.7); text-align: right; margin-top: 5px; font-weight: 600;">Just now <i class="fas fa-check" style="margin-left: 3px;"></i></div>
                    </div>
                 `);
                 const container = document.getElementById('chat-messages');
                 container.scrollTop = container.scrollHeight;
             }
        }
    }
};

window.openLightbox = (src) => {
    const overlay = document.getElementById('lightbox-overlay');
    const img = document.getElementById('lightbox-img');
    if (overlay && img) {
        img.src = src;
        overlay.classList.add('active');
    }
};

window.closeLightbox = () => {
    const overlay = document.getElementById('lightbox-overlay');
    if (overlay) overlay.classList.remove('active');
};

window.toggleDrawer = () => {
    const drawer = document.getElementById('side-drawer');
    const overlay = document.getElementById('drawer-overlay');
    if(drawer && overlay) {
       drawer.classList.toggle('active');
       overlay.classList.toggle('active');
    }
};

window.verifyPayment = (btn) => {
    if(btn.classList.contains('verify-btn')) {
         btn.className = "status-badge verified";
         btn.innerHTML = '<i class="fas fa-check-circle"></i> Payment Verified';
    } else {
         btn.className = "status-badge verify-btn";
         btn.innerHTML = 'Click to Verify';
    }
};

window.simulateCall = () => {
    const screen = document.getElementById('call-screen');
    if (screen) {
        screen.classList.add('active');
        document.getElementById('call-status').innerText = 'Ringing...';
        setTimeout(() => {
             document.getElementById('call-status').innerText = '00:01 Connected';
        }, 3000);
    }
};

window.endCall = () => {
    const screen = document.getElementById('call-screen');
    if (screen) {
        document.getElementById('call-status').innerText = 'Call Ended';
        setTimeout(() => {
             screen.classList.remove('active');
        }, 1000);
    }
};

// --- Handlers ---

const initHandlers = () => {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.onsubmit = (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(loginForm));
            const email = data.email || 'user@example.com';
            const name = email.includes('@') ? email.split('@')[0] : email;
            window.directLogin({ name: name, role: data.role || 'buyer', email: email });
        };
    }

    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.onsubmit = (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(signupForm));
            const email = data.email || 'user@example.com';
            const name = data.name || (email.includes('@') ? email.split('@')[0] : email);
            window.directLogin({ name: name, role: data.role || 'buyer', email: email });
        };
    }

    const postForm = document.getElementById('post-request-form');
    if (postForm) {
        postForm.onsubmit = (e) => {
            e.preventDefault();
            showToast('Broadcasting Requirement...', 'success');
            setTimeout(() => window.navigateTo('buyer-dashboard'), 1000);
        };
    }
};

const loadBuyerRequests = () => {
    const list = document.getElementById('requests-list');
    if (!list) return;
    const items = state.requests.filter(i => i.title.toLowerCase().includes(state.searchQuery));
    if (items.length === 0) { list.innerHTML = '<p class="text-dim">No matching requests found.</p>'; return; }
    list.innerHTML = '<div class="market-grid">' + items.map(item => `
        <div class="card">
            <div>
                <span class="badge">Electronics</span>
                <img src="${item.img}" class="product-img" alt="Product">
                <h3 style="font-size: 1.1rem; min-height: 2.5rem;">${item.title}</h3>
                <span class="product-price">₹${item.budget.toLocaleString()}</span>
                <p class="text-dim mb-4" style="color: #007185; font-weight:700;">${item.offers} Active Seller Bids</p>
            </div>
            <div class="flex gap-2 w-full mt-auto">
                <button class="btn btn-primary w-full" style="padding: 0.5rem;" onclick="navigateTo('chat')">View Bids</button>
                <button class="btn btn-outline" style="padding: 0.5rem;" onclick="showToast('Entering Edit Mode...', 'success')"><i class="fas fa-edit"></i></button>
            </div>
        </div>
    `).join('') + '</div>';
};

const loadMarketFeed = () => {
    const list = document.getElementById('market-list');
    if (!list) return;
    const items = state.offers.filter(i => i.title.toLowerCase().includes(state.searchQuery));
    if (items.length === 0) { list.innerHTML = '<p class="text-dim">No matching market items found.</p>'; return; }
    list.innerHTML = '<div class="market-grid">' + items.map(item => `
        <div class="card">
            <div>
                <span class="badge">Priority Feed</span>
                <img src="${item.img}" class="product-img" alt="Product">
                <h3 style="font-size: 1.1rem; min-height: 2.5rem;">${item.title}</h3>
                <p class="text-dim mb-2">Requested by: ${item.buyer}</p>
                <span class="product-price">₹${item.budget.toLocaleString()}</span>
            </div>
            <button class="btn btn-primary w-full mt-auto" style="padding: 0.5rem;" onclick="openBidModal('${item.title}')">Submit Detailed Bid</button>
        </div>
    `).join('') + '</div>';
};

// --- Start ---
document.addEventListener('DOMContentLoaded', () => {
    window.navigateTo(state.user ? (state.user.role === 'buyer' ? 'buyer-dashboard' : 'seller-dashboard') : 'landing');
});
