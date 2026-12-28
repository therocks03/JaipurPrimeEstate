import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const envPath = path.resolve('.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([^#=]+?)\s*=\s*(.*)\s*$/);
    if (match) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const adminEmail = 'admin@jaipurprimeestate.com';
const adminPassword = process.env.ADMIN_PASSWORD;

if (!url || !key) {
  console.error('❌ Missing Supabase URL or Key in .env.local');
  process.exit(1);
}
if (!adminPassword) {
  console.error('❌ Run with: $env:ADMIN_PASSWORD="your-password"; node scripts/seed.mjs');
  process.exit(1);
}

const supabase = createClient(url, key);

function makeSlug(text, fallback) {
  const base = (text || fallback || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return base || String(fallback || Date.now());
}

async function run() {
  const { error: authErr } = await supabase.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  });
  if (authErr) {
    console.error('❌ Admin login failed:', authErr.message);
    process.exit(1);
  }
  console.log('✅ Logged in as', adminEmail);

  const propFile = path.resolve('_legacy/properties.json');
  if (fs.existsSync(propFile)) {
    const rawProps = JSON.parse(fs.readFileSync(propFile, 'utf8'));
    const rows = rawProps
      .filter((p) => p.name && p.name.toLowerCase() !== 'test')
      .map((p, idx) => ({
        slug: makeSlug(p.name, `property-${idx + 1}`),
        name: p.name,
        type: p.type || 'Residential Plot',
        status: p.status || 'Available',
        price: p.price || '',
        plot_size: p.plotSize || '',
        location: p.location || '',
        tag: p.tag || p.type || '',
        rera_number: p.reraNumber || p.rera || '',
        road_width: p.roadWidth || '',
        possession: p.possession || '',
        map_url: p.mapUrl || '',
        image_url: p.imageUrl || p.img || '',
        images: Array.isArray(p.images) ? p.images : [],
        amenities: Array.isArray(p.amenities) ? p.amenities : [],
        description: p.description || '',
      }));

    const { error } = await supabase.from('properties').upsert(rows, { onConflict: 'slug' });
    if (error) console.error('❌ Properties import error:', error.message);
    else console.log(`✅ Imported ${rows.length} properties`);
  }

  const blogFile = path.resolve('_legacy/blogs.json');
  if (fs.existsSync(blogFile)) {
    const rawBlogs = JSON.parse(fs.readFileSync(blogFile, 'utf8'));
    const rows = rawBlogs
      .filter((b) => b.title)
      .map((b, idx) => ({
        slug: makeSlug(b.title, `post-${idx + 1}`),
        title: b.title,
        category: b.category || 'Market News',
        status: b.status || 'published',
        author: b.author || 'Mr. Kedar Kholiya',
        read_time: b.readTime || '3 min read',
        date_label: b.date || '',
        img: b.img || '',
        excerpt: b.excerpt || '',
        content: b.content || '',
        tags: Array.isArray(b.tags) ? b.tags : [],
      }));

    const { error } = await supabase.from('blogs').upsert(rows, { onConflict: 'slug' });
    if (error) console.error('❌ Blogs import error:', error.message);
    else console.log(`✅ Imported ${rows.length} blog posts`);
  }
}

run();
