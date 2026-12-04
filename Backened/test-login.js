(async () => {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;
  if (!email || !password) {
    console.error('Set TEST_USER_EMAIL and TEST_USER_PASSWORD to run this check.');
    process.exitCode = 1;
    return;
  }

  try {
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api';
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    console.log('Login request status:', res.status);
  } catch (err) {
    console.error(err);
  }
})();
