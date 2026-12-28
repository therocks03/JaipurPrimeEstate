'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import {
  Building2,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  LogOut,
  MessageCircle,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';
const SITE_URL = '[https://www.jaipurprimeestate.com](https://www.jaipurprimeestate.com)';

interface PropertyRow {
  id: number;
  slug: string;
  name: string;
  type: string | null;
  status: string | null;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  rera_number: string | null;
  road_width: string | null;
  possession: string | null;
  map_url: string | null;
  image_url: string | null;
  amenities: string[] | null;
  description: string | null;
  created_at: string;
}

interface BlogRow {
  id: number;
  slug: string;
  title: string;
  category: string | null;
  status: string | null;
  author: string | null;
  read_time: string | null;
  date_label: string | null;
  img: string | null;
  excerpt: string | null;
  content: string | null;
  tags: string[] | null;
  created_at: string;
}

interface LeadRow {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  interest: string | null;
  message: string | null;
  source: string | null;
  created_at: string;
}

interface SocialCopyKit {
  whatsapp_hinglish: string;
  facebook_post: string;
  instagram_caption: string;
}

type Tab = 'properties' | 'blogs' | 'leads';

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const emptyProperty = {
  name: '',
  slug: '',
  type: 'Residential Plot',
  status: 'Available',
  price: '',
  plot_size: '',
  location: '',
  tag: 'JDA Approved',
  rera_number: '',
  road_width: '',
  possession: 'Immediate',
  map_url: '',
  image_url: '',
  amenities: '',
  description: '',
};

const emptyBlog = {
  title: '',
  slug: '',
  category: 'Market News',
  status: 'published',
  author: 'Mr. Kedar Kholiya',
  read_time: '3 min read',
  date_label: '',
  img: '',
  excerpt: '',
  content: '',
  tags: '',
};

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<Tab>('properties');
  const [statusMsg, setStatusMsg] = useState('');
  const [uploading, setUploading] = useState(false);

  const [aiPropLoading, setAiPropLoading] = useState(false);
  const [socialKit, setSocialKit] = useState<SocialCopyKit | null>(null);
  const [copiedKey, setCopiedKey] = useState<string>('');

  const [aiBlogTopic, setAiBlogTopic] = useState('');
  const [aiBlogLoading, setAiBlogLoading] = useState(false);

  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [leads, setLeads] = useState<LeadRow[]>([]);

  const [editingPropertyId, setEditingPropertyId] = useState<number | null>(null);
  const [propForm, setPropForm] = useState(emptyProperty);

  const [editingBlogId, setEditingBlogId] = useState<number | null>(null);
  const [blogForm, setBlogForm] = useState(emptyBlog);

  const showMessage = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 4500);
  };

  const loadData = useCallback(async () => {
    const [pRes, bRes, lRes] = await Promise.all([
      supabase.from('properties').select('*').order('created_at', { ascending: false }),
      supabase.from('blogs').select('*').order('created_at', { ascending: false }),
      supabase.from('leads').select('*').order('created_at', { ascending: false }),
    ]);

    if (pRes.data) setProperties(pRes.data as PropertyRow[]);
    if (bRes.data) setBlogs(bRes.data as BlogRow[]);
    if (lRes.data) setLeads(lRes.data as LeadRow[]);
  }, [supabase]);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (user?.email === ADMIN_EMAIL) {
      loadData();
    }
  }, [user, loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoginError(error.message);
    } else {
      setPassword('');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setProperties([]);
    setBlogs([]);
    setLeads([]);
    setSocialKit(null);
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      showMessage('Could not copy automatically—select the text and press Ctrl+C.');
    }
  };

  const handleGeneratePropertyCopy = async () => {
    if (!propForm.name.trim() && !propForm.location.trim()) {
      showMessage('Enter at least a Property Name or Location before generating AI copy.');
      return;
    }

    setAiPropLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'property_copy', property: propForm }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showMessage(`AI Error: ${data.error || 'Request failed.'}`);
        return;
      }

      if (data.description) {
        setPropForm((prev) => ({ ...prev, description: data.description }));
      }
      setSocialKit({
        whatsapp_hinglish: String(data.whatsapp_hinglish || ''),
        facebook_post: String(data.facebook_post || ''),
        instagram_caption: String(data.instagram_caption || ''),
      });
      showMessage('AI filled your description and generated WhatsApp, Facebook, and Instagram copy.');
    } catch {
      showMessage('Network error while contacting AI endpoint.');
    } finally {
      setAiPropLoading(false);
    }
  };

  const handleGenerateBlogDraft = async () => {
    if (!aiBlogTopic.trim()) {
      showMessage('Enter a Jaipur real estate topic first.');
      return;
    }

    setAiBlogLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'blog_post',
          topic: aiBlogTopic.trim(),
          category: blogForm.category || 'Market News',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showMessage(`AI Error: ${data.error || 'Request failed.'}`);
        return;
      }

      const monthLabel = new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        year: 'numeric',
      }).format(new Date());

      setBlogForm((prev) => ({
        ...prev,
        title: String(data.title || prev.title),
        category: String(data.category || prev.category),
        read_time: String(data.read_time || prev.read_time),
        date_label: prev.date_label || monthLabel,
        excerpt: String(data.excerpt || prev.excerpt),
        content: String(data.content || prev.content),
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : prev.tags,
      }));
      showMessage('AI blog draft ready—review details and click Save Post to publish.');
    } catch {
      showMessage('Network error while generating blog draft.');
    } finally {
      setAiBlogLoading(false);
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    folder: 'properties' | 'blogs'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const filePath = `${folder}/${Date.now()}-${cleanName}`;

    const { error } = await supabase.storage.from('media').upload(filePath, file);
    if (error) {
      showMessage(`Upload failed: ${error.message}`);
    } else {
      const { data } = supabase.storage.from('media').getPublicUrl(filePath);
      if (folder === 'properties') {
        setPropForm((prev) => ({ ...prev, image_url: data.publicUrl }));
      } else {
        setBlogForm((prev) => ({ ...prev, img: data.publicUrl }));
      }
      showMessage('Image uploaded to Supabase media bucket.');
    }
    setUploading(false);
    e.target.value = '';
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalSlug = slugify(propForm.slug || propForm.name) || `property-${Date.now()}`;
    const payload = {
      slug: finalSlug,
      name: propForm.name.trim(),
      type: propForm.type.trim() || 'Residential Plot',
      status: propForm.status,
      price: propForm.price.trim(),
      plot_size: propForm.plot_size.trim(),
      location: propForm.location.trim(),
      tag: propForm.tag.trim(),
      rera_number: propForm.rera_number.trim(),
      road_width: propForm.road_width.trim(),
      possession: propForm.possession.trim(),
      map_url: propForm.map_url.trim(),
      image_url: propForm.image_url.trim(),
      amenities: propForm.amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      description: propForm.description.trim(),
    };

    const { error } = editingPropertyId
      ? await supabase.from('properties').update(payload).eq('id', editingPropertyId)
      : await supabase.from('properties').insert([payload]);

    if (error) {
      showMessage(`Save error: ${error.message}`);
      return;
    }

    showMessage(editingPropertyId ? 'Property updated.' : 'Property published.');
    setEditingPropertyId(null);
    setPropForm(emptyProperty);
    await loadData();
  };

  const handleEditProperty = (p: PropertyRow) => {
    setEditingPropertyId(p.id);
    setPropForm({
      name: p.name || '',
      slug: p.slug || '',
      type: p.type || 'Residential Plot',
      status: p.status || 'Available',
      price: p.price || '',
      plot_size: p.plot_size || '',
      location: p.location || '',
      tag: p.tag || '',
      rera_number: p.rera_number || '',
      road_width: p.road_width || '',
      possession: p.possession || '',
      map_url: p.map_url || '',
      image_url: p.image_url || '',
      amenities: Array.isArray(p.amenities) ? p.amenities.join(', ') : '',
      description: p.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProperty = async (id: number) => {
    if (!window.confirm('Delete this property listing?')) return;
    const { error } = await supabase.from('properties').delete().eq('id', id);
    if (error) showMessage(`Delete failed: ${error.message}`);
    else {
      showMessage('Property deleted.');
      await loadData();
    }
  };

  const handleTogglePropertyStatus = async (p: PropertyRow) => {
    const nextStatus = p.status === 'Sold' ? 'Available' : 'Sold';
    const { error } = await supabase
      .from('properties')
      .update({ status: nextStatus })
      .eq('id', p.id);
    if (error) showMessage(`Update failed: ${error.message}`);
    else {
      showMessage(`Marked as ${nextStatus}.`);
      await loadData();
    }
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalSlug = slugify(blogForm.slug || blogForm.title) || `post-${Date.now()}`;
    const payload = {
      slug: finalSlug,
      title: blogForm.title.trim(),
      category: blogForm.category.trim() || 'Market News',
      status: blogForm.status,
      author: blogForm.author.trim() || 'Mr. Kedar Kholiya',
      read_time: blogForm.read_time.trim() || '3 min read',
      date_label: blogForm.date_label.trim(),
      img: blogForm.img.trim(),
      excerpt: blogForm.excerpt.trim(),
      content: blogForm.content.trim(),
      tags: blogForm.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    const { error } = editingBlogId
      ? await supabase.from('blogs').update(payload).eq('id', editingBlogId)
      : await supabase.from('blogs').insert([payload]);

    if (error) {
      showMessage(`Save error: ${error.message}`);
      return;
    }

    showMessage(editingBlogId ? 'Blog post updated.' : 'Blog post saved.');
    setEditingBlogId(null);
    setBlogForm(emptyBlog);
    setAiBlogTopic('');
    await loadData();
  };

  const handleEditBlog = (b: BlogRow) => {
    setEditingBlogId(b.id);
    setBlogForm({
      title: b.title || '',
      slug: b.slug || '',
      category: b.category || 'Market News',
      status: b.status || 'published',
      author: b.author || 'Mr. Kedar Kholiya',
      read_time: b.read_time || '3 min read',
      date_label: b.date_label || '',
      img: b.img || '',
      excerpt: b.excerpt || '',
      content: b.content || '',
      tags: Array.isArray(b.tags) ? b.tags.join(', ') : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteBlog = async (id: number) => {
    if (!window.confirm('Delete this blog post?')) return;
    const { error } = await supabase.from('blogs').delete().eq('id', id);
    if (error) showMessage(`Delete failed: ${error.message}`);
    else {
      showMessage('Blog post deleted.');
      await loadData();
    }
  };

  const handleDeleteLead = async (id: number) => {
    if (!window.confirm('Delete this lead?')) return;
    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (error) showMessage(`Delete failed: ${error.message}`);
    else {
      showMessage('Lead deleted.');
      await loadData();
    }
  };

  const getWhatsAppShareUrl = (p: PropertyRow) => {
    const url = `${SITE_URL}/property/${p.slug}`;
    const text = [
      `*${p.name}*`,
      p.location ? `Location: ${p.location}` : '',
      p.price ? `Price: ${p.price}` : '',
      p.plot_size ? `Plot Size: ${p.plot_size}` : '',
      p.tag ? `Approval: ${p.tag}` : '',
      `View details & site visit: ${url}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `[https://wa.me/?text=$](https://wa.me/?text=$){encodeURIComponent(text)}`;
  };

  const getFacebookShareUrl = (p: PropertyRow) => {
    const url = `${SITE_URL}/property/${p.slug}`;
    return `[https://www.facebook.com/sharer/sharer.php?u=$](https://www.facebook.com/sharer/sharer.php?u=$){encodeURIComponent(url)}`;
  };

  const getLeadWhatsAppUrl = (phone: string, name: string) => {
    const digits = phone.replace(/\D/g, '');
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    const msg = `Hi ${name}, thank you for contacting Jaipur PrimeEstate. How can I help you with JDA approved plots in Jaipur?`;
    return `[https://wa.me/$](https://wa.me/$){normalized}?text=${encodeURIComponent(msg)}`;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] flex items-center justify-center text-[#7A6A50]">
        Loading admin console...
      </div>
    );
  }

  if (!user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-screen bg-[#1A1208] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#FAF6EE] rounded-lg border-2 border-[#C9A84C] p-8 shadow-xl">
          <h1 className="text-2xl font-serif text-[#1A1208] text-center">Jaipur PrimeEstate</h1>
          <p className="text-xs uppercase tracking-widest text-[#A07830] text-center mt-1 mb-6">
            Admin Console
          </p>

          {user && user.email !== ADMIN_EMAIL && (
            <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-sm text-red-700">
              Signed in as {user.email}. Please sign in with {ADMIN_EMAIL}.
              <button onClick={handleLogout} className="block mt-2 underline font-semibold">
                Sign out
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#7A6A50] mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-[#e8dfc8] rounded bg-white text-[#1A1208]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#7A6A50] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-[#e8dfc8] rounded bg-white text-[#1A1208]"
              />
            </div>
            {loginError && <p className="text-sm text-red-600">{loginError}</p>}
            <button
              type="submit"
              className="w-full bg-[#C9A84C] text-[#1A1208] font-semibold py-2.5 rounded hover:bg-[#A07830] hover:text-white transition"
            >
              Sign In
            </button>
          </form>

          <Link className="block text-center text-xs text-[#7A6A50] hover:text-[#1A1208] mt-6 underline" href="/">
            Back to Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#3A2E1E]">
      <header className="bg-[#1A1208] text-white border-b border-[#C9A84C]/40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xl font-serif text-[#C9A84C]">Jaipur PrimeEstate Admin</p>
            <p className="text-xs text-[#D8CCB8]">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 border border-white/25 rounded hover:bg-white/10 transition" href="/">
              <ExternalLink className="w-3.5 h-3.5"/> View Site
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-[#C9A84C] text-[#1A1208] font-semibold rounded hover:bg-[#A07830] hover:text-white transition"
            >
              <LogOut className="w-3.5 h-3.5"/> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {statusMsg && (
          <div className="mb-5 px-4 py-3 rounded bg-[#1A1208] text-[#C9A84C] text-sm font-medium">
            {statusMsg}
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6 border-b border-[#e8dfc8] pb-3">
          <button
            onClick={() => setTab('properties')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold transition ${
              tab === 'properties'
                ? 'bg-[#1A1208] text-[#C9A84C]'
                : 'bg-white border border-[#e8dfc8] text-[#3A2E1E]'
            }`}
          >
            <Building2 className="w-4 h-4"/> Properties ({properties.length})
          </button>
          <button
            onClick={() => setTab('blogs')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold transition ${
              tab === 'blogs'
                ? 'bg-[#1A1208] text-[#C9A84C]'
                : 'bg-white border border-[#e8dfc8] text-[#3A2E1E]'
            }`}
          >
            <FileText className="w-4 h-4"/> Blogs ({blogs.length})
          </button>
          <button
            onClick={() => setTab('leads')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold transition ${
              tab === 'leads'
                ? 'bg-[#1A1208] text-[#C9A84C]'
                : 'bg-white border border-[#e8dfc8] text-[#3A2E1E]'
            }`}
          >
            <Users className="w-4 h-4"/> Leads ({leads.length})
          </button>
        </div>

        {/* PROPERTIES TAB */}
        {tab === 'properties' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveProperty}
              className="bg-white border border-[#e8dfc8] rounded-lg p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-serif text-[#1A1208] inline-flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#A07830]"/>
                  {editingPropertyId ? 'Edit Property' : 'Add New Property'}
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={aiPropLoading}
                    onClick={handleGeneratePropertyCopy}
                    className="inline-flex items-center gap-1.5 text-xs bg-[#1A1208] text-[#C9A84C] px-3.5 py-2 rounded font-semibold hover:bg-[#3A2E1E] transition disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5"/>
                    {aiPropLoading ? 'Generating...' : 'Generate with AI'}
                  </button>
                  {editingPropertyId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPropertyId(null);
                        setPropForm(emptyProperty);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-[#7A6A50] hover:text-[#1A1208]"
                    >
                      <X className="w-3.5 h-3.5"/> Cancel Edit
                    </button>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="Property Name *"
                  value={propForm.name}
                  onChange={(e) => setPropForm({ ...propForm, name: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Location (e.g., Tonk Road, Jaipur)"
                  value={propForm.location}
                  onChange={(e) => setPropForm({ ...propForm, location: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Price (e.g., Rs. 24,500 / sq. yd.)"
                  value={propForm.price}
                  onChange={(e) => setPropForm({ ...propForm, price: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Plot Size (e.g., 100 - 250 Sq. Yd.)"
                  value={propForm.plot_size}
                  onChange={(e) => setPropForm({ ...propForm, plot_size: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Tag (e.g., JDA & RERA Approved)"
                  value={propForm.tag}
                  onChange={(e) => setPropForm({ ...propForm, tag: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <select
                  value={propForm.status}
                  onChange={(e) => setPropForm({ ...propForm, status: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm bg-white"
                >
                  <option value="Available">Available</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Sold">Sold</option>
                </select>
                <input
                  placeholder="Type (e.g., Residential Plot)"
                  value={propForm.type}
                  onChange={(e) => setPropForm({ ...propForm, type: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="RERA Number"
                  value={propForm.rera_number}
                  onChange={(e) => setPropForm({ ...propForm, rera_number: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Road Width (e.g., 40 ft)"
                  value={propForm.road_width}
                  onChange={(e) => setPropForm({ ...propForm, road_width: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Possession (e.g., Immediate)"
                  value={propForm.possession}
                  onChange={(e) => setPropForm({ ...propForm, possession: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Custom URL Slug (optional)"
                  value={propForm.slug}
                  onChange={(e) => setPropForm({ ...propForm, slug: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Google Maps URL"
                  value={propForm.map_url}
                  onChange={(e) => setPropForm({ ...propForm, map_url: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-3 items-center">
                <input
                  placeholder="Cover Image URL (or upload a photo)"
                  value={propForm.image_url}
                  onChange={(e) => setPropForm({ ...propForm, image_url: e.target.value })}
                  className="flex-1 min-w-[240px] px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F0E8D6] text-[#1A1208] rounded text-sm font-semibold cursor-pointer hover:bg-[#e8dfc8] transition">
                  <Upload className="w-4 h-4"/>
                  {uploading ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleImageUpload(e, 'properties')}
                  />
                </label>
              </div>

              <input
                placeholder="Amenities (comma-separated: Gated Entry, Park, 24x7 Security)"
                value={propForm.amenities}
                onChange={(e) => setPropForm({ ...propForm, amenities: e.target.value })}
                className="w-full px-3 py-2 border border-[#e8dfc8] rounded text-sm"
              />
              <textarea
                rows={4}
                placeholder="Property description & highlights (or click Generate with AI above)"
                value={propForm.description}
                onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                className="w-full px-3 py-2 border border-[#e8dfc8] rounded text-sm"
              />

              <button
                type="submit"
                className="bg-[#C9A84C] text-[#1A1208] font-semibold px-6 py-2.5 rounded hover:bg-[#A07830] hover:text-white transition"
              >
                {editingPropertyId ? 'Update Property' : 'Publish Property'}
              </button>
            </form>

            {socialKit && (
              <div className="bg-[#F0E8D6]/70 border border-[#C9A84C] rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-serif text-[#1A1208] inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#A07830]"/> AI Social Media Copy Kit
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSocialKit(null)}
                    className="text-xs text-[#7A6A50] hover:text-[#1A1208]"
                  >
                    Dismiss
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-white border border-[#e8dfc8] rounded p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#1e8449]">WhatsApp (Hinglish)</span>
                      <div className="flex items-center gap-2">
                        <a
                          href={`[https://wa.me/?text=$](https://wa.me/?text=$){encodeURIComponent(socialKit.whatsapp_hinglish)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[#25D366] font-semibold hover:underline"
                        >
                          Send
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyText('wa', socialKit.whatsapp_hinglish)}
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-[#e8dfc8] rounded"
                        >
                          {copiedKey === 'wa' ? <Check className="w-3 h-3"/> : <Copy className="w-3 h-3"/>}
                          {copiedKey === 'wa' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[#3A2E1E] whitespace-pre-line">{socialKit.whatsapp_hinglish}</p>
                  </div>

                  <div className="bg-white border border-[#e8dfc8] rounded p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#1877F2]">Facebook Post</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText('fb', socialKit.facebook_post)}
                        className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-[#e8dfc8] rounded"
                      >
                        {copiedKey === 'fb' ? <Check className="w-3 h-3"/> : <Copy className="w-3 h-3"/>}
                        {copiedKey === 'fb' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="text-xs text-[#3A2E1E] whitespace-pre-line">{socialKit.facebook_post}</p>
                  </div>

                  <div className="bg-white border border-[#e8dfc8] rounded p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#A07830]">Instagram Caption</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText('ig', socialKit.instagram_caption)}
                        className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-[#e8dfc8] rounded"
                      >
                        {copiedKey === 'ig' ? <Check className="w-3 h-3"/> : <Copy className="w-3 h-3"/>}
                        {copiedKey === 'ig' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="text-xs text-[#3A2E1E] whitespace-pre-line">{socialKit.instagram_caption}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {properties.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-[#e8dfc8] rounded-lg p-4 flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div className="flex gap-3">
                    {p.image_url && (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-24 h-20 object-cover rounded border border-[#e8dfc8] shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-[#1A1208] truncate">{p.name}</h3>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded font-semibold shrink-0 ${
                            p.status === 'Sold'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-green-50 text-green-700'
                          }`}
                        >
                          {p.status || 'Available'}
                        </span>
                      </div>
                      <p className="text-xs text-[#7A6A50] truncate">{p.location}</p>
                      <p className="text-sm font-bold text-[#1A1208] mt-1">
                        {p.price || 'Price on Request'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F0E8D6]">
                    <a
                      href={getWhatsAppShareUrl(p)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-[#25D366] text-white px-2.5 py-1.5 rounded font-semibold hover:brightness-95"
                    >
                      <MessageCircle className="w-3.5 h-3.5"/> WhatsApp
                    </a>
                    <a
                      href={getFacebookShareUrl(p)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-[#1877F2] text-white px-2.5 py-1.5 rounded font-semibold hover:brightness-95"
                    >
                      <Share2 className="w-3.5 h-3.5"/> Facebook
                    </a>
                    <button
                      onClick={() => handleTogglePropertyStatus(p)}
                      className="text-xs px-2.5 py-1.5 border border-[#e8dfc8] rounded hover:bg-[#FAF6EE]"
                    >
                      Mark {p.status === 'Sold' ? 'Available' : 'Sold'}
                    </button>
                    <button
                      onClick={() => handleEditProperty(p)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 border border-[#e8dfc8] rounded hover:bg-[#FAF6EE]"
                    >
                      <Edit3 className="w-3.5 h-3.5"/> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProperty(p.id)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 text-red-700 border border-red-200 rounded hover:bg-red-50 ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5"/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BLOGS TAB */}
        {tab === 'blogs' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveBlog}
              className="bg-white border border-[#e8dfc8] rounded-lg p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-serif text-[#1A1208] inline-flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#A07830]"/>
                  {editingBlogId ? 'Edit Blog Post' : 'Add Blog / Market Update'}
                </h2>
                {editingBlogId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBlogId(null);
                      setBlogForm(emptyBlog);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#7A6A50]"
                  >
                    <X className="w-3.5 h-3.5"/> Cancel Edit
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2 p-3 rounded bg-[#FAF6EE] border border-[#e8dfc8]">
                <input
                  placeholder='AI Blog Topic (e.g., "Ring Road growth near Tonk Road & Mahindra SEZ")'
                  value={aiBlogTopic}
                  onChange={(e) => setAiBlogTopic(e.target.value)}
                  className="flex-1 min-w-[240px] px-3 py-2 border border-[#e8dfc8] rounded bg-white text-sm"
                />
                <button
                  type="button"
                  disabled={aiBlogLoading}
                  onClick={handleGenerateBlogDraft}
                  className="inline-flex items-center gap-1.5 bg-[#1A1208] text-[#C9A84C] px-4 py-2 rounded text-xs font-semibold hover:bg-[#3A2E1E] transition disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5"/>
                  {aiBlogLoading ? 'Drafting...' : 'Draft Blog with AI'}
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="Post Title *"
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="md:col-span-2 px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <select
                  value={blogForm.status}
                  onChange={(e) => setBlogForm({ ...blogForm, status: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm bg-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
                <input
                  placeholder="Category"
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Date Label (e.g., Dec 2026)"
                  value={blogForm.date_label}
                  onChange={(e) => setBlogForm({ ...blogForm, date_label: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <input
                  placeholder="Read Time (e.g., 3 min read)"
                  value={blogForm.read_time}
                  onChange={(e) => setBlogForm({ ...blogForm, read_time: e.target.value })}
                  className="px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-3 items-center">
                <input
                  placeholder="Cover Image URL"
                  value={blogForm.img}
                  onChange={(e) => setBlogForm({ ...blogForm, img: e.target.value })}
                  className="flex-1 min-w-[240px] px-3 py-2 border border-[#e8dfc8] rounded text-sm"
                />
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F0E8D6] text-[#1A1208] rounded text-sm font-semibold cursor-pointer">
                  <Upload className="w-4 h-4"/>
                  {uploading ? 'Uploading...' : 'Upload Cover'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleImageUpload(e, 'blogs')}
                  />
                </label>
              </div>

              <input
                placeholder="Short excerpt"
                value={blogForm.excerpt}
                onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                className="w-full px-3 py-2 border border-[#e8dfc8] rounded text-sm"
              />
              <textarea
                rows={6}
                placeholder="Full article content"
                value={blogForm.content}
                onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                className="w-full px-3 py-2 border border-[#e8dfc8] rounded text-sm"
              />
              <input
                placeholder="Tags (comma-separated: JDA, Ring Road, Jaipur)"
                value={blogForm.tags}
                onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                className="w-full px-3 py-2 border border-[#e8dfc8] rounded text-sm"
              />

              <button
                type="submit"
                className="bg-[#C9A84C] text-[#1A1208] font-semibold px-6 py-2.5 rounded hover:bg-[#A07830] hover:text-white transition"
              >
                {editingBlogId ? 'Update Post' : 'Save Post'}
              </button>
            </form>

            <div className="space-y-3">
              {blogs.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-[#e8dfc8] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] uppercase font-semibold text-[#A07830]">
                      {b.category} · {b.status}
                    </span>
                    <h3 className="font-semibold text-[#1A1208]">{b.title}</h3>
                    <p className="text-xs text-[#7A6A50] truncate">{b.excerpt}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditBlog(b)}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 border border-[#e8dfc8] rounded hover:bg-[#FAF6EE]"
                    >
                      <Edit3 className="w-3.5 h-3.5"/> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteBlog(b.id)}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 text-red-700 border border-red-200 rounded hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5"/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LEADS TAB */}
        {tab === 'leads' && (
          <div className="bg-white border border-[#e8dfc8] rounded-lg overflow-hidden shadow-sm">
            {leads.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#7A6A50]">No website leads yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#FAF6EE] border-b border-[#e8dfc8] text-xs uppercase text-[#7A6A50]">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Interest</th>
                      <th className="px-4 py-3">Message</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E8D6]">
                    {leads.map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-3 font-medium text-[#1A1208]">{l.name}</td>
                        <td className="px-4 py-3">{l.phone}</td>
                        <td className="px-4 py-3 text-[#7A6A50]">{l.interest || '-'}</td>
                        <td className="px-4 py-3 text-[#7A6A50] max-w-xs truncate">
                          {l.message || '-'}
                        </td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          <a
                            href={getLeadWhatsAppUrl(l.phone, l.name)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs bg-[#25D366] text-white px-2.5 py-1 rounded font-semibold"
                          >
                            <MessageCircle className="w-3.5 h-3.5"/> Reply
                          </a>
                          <button
                            onClick={() => handleDeleteLead(l.id)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 text-red-700 border border-red-200 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5"/>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
