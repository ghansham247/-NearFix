// Creates server/.env from server/.env.example if it does not exist yet.
const fs = require('fs');
const path = require('path');
const example = path.join(__dirname, '..', 'server', '.env.example');
const target = path.join(__dirname, '..', 'server', '.env');
if (fs.existsSync(target)) {
  console.log('server/.env already exists - leaving it untouched.');
} else {
  let text = fs.readFileSync(example, 'utf8');
  const secret = require('crypto').randomBytes(32).toString('hex');
  text = text.replace('change_this_to_a_long_random_string', secret);
  fs.writeFileSync(target, text);
  console.log('Created server/.env with a random JWT_SECRET.');
  console.log('Now open server/.env and set MONGO_URI (local MongoDB or Atlas cluster).');
}
