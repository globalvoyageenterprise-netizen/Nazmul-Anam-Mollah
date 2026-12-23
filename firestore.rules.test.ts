// Reference test suite verifying the Dirty Dozen security invariants against firestore.rules
// Intended for @firebase/rules-unit-testing execution when emulator is available.
export const dirtyDozenCases = [
  { id: 1, path: 'site_config/homepage', op: 'update', auth: null, expect: 'PERMISSION_DENIED' },
  { id: 2, path: 'projects/proj_1', op: 'create', auth: { uid: 'u1', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { id: 3, path: 'blog_posts', op: 'list', auth: null, filter: 'all', expect: 'PERMISSION_DENIED' },
  { id: 4, path: 'contact_messages/msg_1', op: 'get', auth: null, expect: 'PERMISSION_DENIED' },
  { id: 5, path: 'contact_messages/msg_1', op: 'create', payload: { status: 'replied', isAdmin: true }, expect: 'PERMISSION_DENIED' },
  { id: 6, path: 'users/u1', op: 'create', auth: { uid: 'u1', email_verified: true }, payload: { role: 'admin' }, expect: 'PERMISSION_DENIED' },
  { id: 7, path: 'users/u1', op: 'update', auth: { uid: 'u1', email_verified: true }, payload: { role: 'admin' }, expect: 'PERMISSION_DENIED' },
  { id: 8, path: 'users/u2/private/info', op: 'get', auth: { uid: 'u1', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { id: 9, path: 'blog_comments/c1', op: 'create', auth: { uid: 'u1', email_verified: true }, payload: { authorUid: 'u2', status: 'approved' }, expect: 'PERMISSION_DENIED' },
  { id: 10, path: 'blog_comments/c1', op: 'create', auth: { uid: 'u1', email_verified: true }, payload: { postId: 'missing_post' }, expect: 'PERMISSION_DENIED' },
  { id: 11, path: 'contact_messages/' + 'a'.repeat(200), op: 'create', expect: 'PERMISSION_DENIED' },
  { id: 12, path: 'projects/proj_1', op: 'delete', auth: { uid: 'spoof', email: 'globalvoyageenterprise@gmail.com', email_verified: false }, expect: 'PERMISSION_DENIED' },
];
