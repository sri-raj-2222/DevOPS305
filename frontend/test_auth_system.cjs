// Automated End-to-End Test for Universal Auth, Roles, Admin (9182248788 / 123456), and Registration

// Mock localStorage in Node environment
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
}

global.localStorage = new LocalStorageMock();
global.window = {
  dispatchEvent: (event) => {},
  addEventListener: () => {},
  removeEventListener: () => {},
};
global.CustomEvent = class CustomEvent {
  constructor(name, opts) {
    this.name = name;
    this.detail = opts?.detail;
  }
};

async function runAuthTests() {
  console.log('══════════════════════════════════════════════════════════════');
  console.log('🧪 Running Universal Auth, Role & Registration Test Suite');
  console.log('══════════════════════════════════════════════════════════════\n');

  let passed = 0;
  let total = 0;

  function assert(condition, testName) {
    total++;
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
    }
  }

  // Import compiled modules dynamically
  const {
    login, registerUser, getCurrentUser, logout,
    MASTER_ADMIN_CREDENTIALS, MASTER_ADMIN_USER,
  } = await import('./src/data/userAuthStore.ts');

  // Test 1: Master Admin Login with 9182248788 and 123456
  console.log('🔹 Step 1: Testing Master Admin Login (9182248788 / 123456)');
  const adminRes = login('9182248788', '123456');
  assert(adminRes.success === true, 'Admin login succeeds with 9182248788 / 123456');
  assert(adminRes.role === 'admin', 'Assigned role is "admin"');
  assert(adminRes.user?.phone === '9182248788', 'User phone matches 9182248788');
  assert(getCurrentUser()?.role === 'admin', 'Session active with role "admin"');

  // Test 2: Master Admin with formatted phone number
  console.log('\n🔹 Step 2: Testing Admin Login with spacing / +91 prefix');
  const formattedAdminRes = login('+91 91822 48788', '123456');
  assert(formattedAdminRes.success === true, 'Admin login succeeds with formatted phone');
  assert(formattedAdminRes.role === 'admin', 'Formatted login assigns role "admin"');

  // Test 3: Standard / Demo User Login (9876543210 / 123456)
  console.log('\n🔹 Step 3: Testing Default Demo Beneficiary Login');
  const userRes = login('9876543210', '123456');
  assert(userRes.success === true, 'User login succeeds for 9876543210');
  assert(userRes.role === 'user', 'Assigned role is "user"');
  assert(getCurrentUser()?.role === 'user', 'Session active with role "user"');

  // Test 4: Invalid Password Rejection
  console.log('\n🔹 Step 4: Testing Invalid Password Rejection');
  const failRes = login('9182248788', 'wrong_pass_999');
  assert(failRes.success === false, 'Invalid admin password rejected');
  const failUserRes = login('9876543210', 'wrong_pass_999');
  assert(failUserRes.success === false, 'Invalid user password rejected');

  // Test 5: New User Registration
  console.log('\n🔹 Step 5: Testing New User Registration Page Flow');
  const testPhone = '9848099887';
  const regRes = registerUser({
    name: 'Srinivas Rao',
    phone: testPhone,
    password: 'securePass123',
    businessType: 'Kirana Store',
    businessName: 'Srinivas Provisions',
    district: 'East Godavari',
    state: 'Andhra Pradesh',
    language: 'te',
  });

  assert(regRes.success === true, 'Registration succeeds for new user');
  assert(regRes.role === 'user', 'Newly registered account has role "user"');
  assert(regRes.user?.name === 'Srinivas Rao', 'Registered user name is stored');
  assert(getCurrentUser()?.phone === testPhone, 'Registered user is automatically logged in');

  // Test 6: Sign Out and Re-Login as Newly Registered User
  console.log('\n🔹 Step 6: Testing Sign Out & Re-Login for Registered User');
  logout();
  assert(getCurrentUser() === null, 'Session cleared on logout');

  const reLoginRes = login(testPhone, 'securePass123');
  assert(reLoginRes.success === true, 'Login with registered credentials succeeds');
  assert(reLoginRes.role === 'user', 'Role preserved as "user" on re-login');
  assert(reLoginRes.user?.businessName === 'Srinivas Provisions', 'User business profile restored');

  // Test 7: Duplicate Registration Protection
  console.log('\n🔹 Step 7: Testing Duplicate Phone Protection');
  const dupRes = registerUser({
    name: 'Another User',
    phone: testPhone,
    password: 'password999',
    businessType: 'Dairy',
    businessName: 'Another Dairy',
    district: 'West Godavari',
    state: 'Andhra Pradesh',
  });
  assert(dupRes.success === false, 'Duplicate phone number registration rejected');

  console.log('\n══════════════════════════════════════════════════════════════');
  console.log(`📊 Test Results: ${passed} / ${total} assertions passed (${Math.round((passed / total) * 100)}%)`);
  console.log('══════════════════════════════════════════════════════════════\n');

  if (passed === total) {
    console.log('🎉 ALL AUTHENTICATION, ROLE & REGISTRATION TESTS PASSED!');
    process.exit(0);
  } else {
    console.error('⚠️ Some tests failed.');
    process.exit(1);
  }
}

runAuthTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
