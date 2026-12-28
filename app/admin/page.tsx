'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import {
  Building2,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Image as ImageIcon,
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
const SITE_URL = 'https://www.jaipurprimeestate.com';

const ELEVATION_STYLES = [
  'Contemporary Duplex (G+1)',
  'Jaipur Modern Courtyard Villa',
  'Dual-Unit Rental-Ready Floors',
  'Luxury Corner Villa Elevation',
];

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
  images: string[] | null;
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

interface RenderResult {
  publicUrl: string;
  model: string;
  usedReferenceImage: boolean;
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
  images: [] as string[],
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

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#07090D] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/70';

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
  const [copiedKey, setCopiedKey] = useState('');

  const [renderStyle, setRenderStyle] = useState(ELEVATION_STYLES[0]);
  const [useSourceImage, setUseSourceImage] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [renderResult, setRenderResult] = useState<RenderResult | null>(null);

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
    setTimeout(() => setStatusMsg(''), 5500);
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
    if (error) setLoginError(error.message);
    else setPassword('');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setProperties([]);
    setBlogs([]);
    setLeads([]);
    setSocialKit(null);
    setRenderResult(null);
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      showMessage('Could not copy automatically—select text and press Ctrl+C.');
    }
  };

  const handleGeneratePropertyCopy = async () => {
    if (!propForm.name.trim() && !propForm.location.trim()) {
      showMessage('Enter at least a Property Name or Location first.');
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
        setPropForm((prev) => ({ ...prev, description: String(data.description) }));
      }
      setSocialKit({
        whatsapp_hinglish: String(data.whatsapp_hinglish || ''),
        facebook_post: String(data.facebook_post || ''),
        instagram_caption: String(data.instagram_caption || ''),
      });
      showMessage('AI populated your description and generated the 3-format social copy kit.');
    } catch {
      showMessage('Network error contacting /api/ai.');
    } finally {
      setAiPropLoading(false);
    }
  };

  const handleRenderElevation = async () => {
    if (!propForm.name.trim() && !propForm.location.trim()) {
      showMessage('Enter at least a Property Name or Location before rendering a 3D concept.');
      return;
    }

    setRendering(true);
    setRenderResult(null);
    try {
      const res = await fetch('/api/render-elevation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property: {
            name: propForm.name,
            slug: propForm.slug,
            type: propForm.type,
            plot_size: propForm.plot_size,
            road_width: propForm.road_width,
            location: propForm.location,
          },
          style: renderStyle,
          useSourceImage: useSourceImage && Boolean(propForm.image_url.trim()),
          sourceImageUrl: propForm.image_url.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showMessage(`Render Error: ${data.error || 'Could not generate image.'}`);
        return;
      }

      setRenderResult({
        publicUrl: String(data.publicUrl),
        model: String(data.model || 'gemini-nano-banana-3'),
        usedReferenceImage: Boolean(data.usedReferenceImage),
      });
      showMessage('3D elevation rendered and saved to Supabase media/renders. Choose Add to Gallery or Set as Cover.');
    } catch {
      showMessage('Network error contacting /api/render-elevation.');
    } finally {
      setRendering(false);
    }
  };

  const handleAddRenderToGallery = () => {
    if (!renderResult) return;
    setPropForm((prev) => ({
      ...prev,
      images: prev.images.includes(renderResult.publicUrl)
        ? prev.images
        : [...prev.images, renderResult.publicUrl],
    }));
    showMessage(
      editingPropertyId
        ? 'Added 3D concept to gallery—click Update Property to save it live.'
        : 'Added 3D concept to gallery—click Publish Property to save it live.'
    );
  };

  const handleUseRenderAsCover = () => {
    if (!renderResult) return;
    setPropForm((prev) => ({
      ...prev,
      image_url: renderResult.publicUrl,
    }));
    showMessage(
      editingPropertyId
        ? 'Set as cover photo—click Update Property to save it live.'
        : 'Set as cover photo—click Publish Property to save it live.'
    );
  };

  const handleRemoveGalleryImage = (urlToRemove: string) => {
    setPropForm((prev) => ({
      ...prev,
      images: prev.images.filter((url) => url !== urlToRemove),
    }));
  };

  const handleGenerateBlogDraft = async () => {
    if (!aiBlogTopic.trim()) {
      showMessage('Enter a blog topic first.');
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
      showMessage('AI blog draft ready—review details and click Save Post.');
    } catch {
      showMessage('Network error while drafting blog.');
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
      images: propForm.images,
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
    setRenderResult(null);
    await loadData();
  };

  const handleEditProperty = (p: PropertyRow) => {
    setEditingPropertyId(p.id);
    setRenderResult(null);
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
      images: Array.isArray(p.images) ? p.images.filter(Boolean) : [],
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
      `View blueprint & site visit: ${url}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const getFacebookShareUrl = (p: PropertyRow) => {
    const url = `${SITE_URL}/property/${p.slug}`;
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  };

  const getLeadWhatsAppUrl = (phone: string, name: string) => {
    const digits = phone.replace(/\D/g, '');
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    const msg = `Hi ${name}, thank you for contacting Jaipur PrimeEstate. How can I help you with JDA approved plots in Jaipur?`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
  };

  const activeCount = properties.filter((p) => p.status !== 'Sold').length;
  const soldCount = properties.filter((p) => p.status === 'Sold').length;
  const pubBlogsCount = blogs.filter((b) => b.status === 'published').length;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#07090D] flex items-center justify-center text-sm text-slate-400">
        Loading command center...
      </div>
    );
  }

  if (!user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-screen bg-[#07090D] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-[#D4AF37]/40 bg-[#0D1117] p-8 shadow-2xl shadow-black/60">
          <div className="text-center mb-6">
            <span className="inline-flex w-10 h-10 rounded-xl bg-gradient-to-br from-[#E5C76B] to-[#9E7B23] text-[#07090D] font-bold text-sm items-center justify-center mb-3">
              JP
            </span>
            <h1 className="text-2xl font-semibold text-white">Jaipur PrimeEstate</h1>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] mt-1">
              AI Command Center
            </p>
          </div>

          {user && user.email !== ADMIN_EMAIL && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-300">
              Signed in as {user.email}. Please sign in with {ADMIN_EMAIL}.
              <button onClick={handleLogout} className="block mt-2 underline font-semibold">
                Sign out
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
            </div>
            {loginError && <p className="text-xs text-rose-400">{loginError}</p>}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] font-semibold py-3 rounded-xl hover:brightness-110 transition text-sm"
            >
              Sign In
            </button>
          </form>

          <Link href="/" className="block text-center text-xs text-slate-400 hover:text-[#E5C76B] mt-6 underline">
            Back to Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090D] text-slate-100">
      <header className="border-b border-white/10 bg-[#0A0D13]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-lg font-semibold text-[#E5C76B]">Jaipur PrimeEstate Command Center</p>
            <p className="text-xs text-slate-400">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="text-xs px-3 py-2 border border-white/10 rounded-lg text-slate-300 hover:text-[#E5C76B] hover:border-[#D4AF37]/40 transition"
            >
              Sitemap
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noreferrer"
              className="text-xs px-3 py-2 border border-white/10 rounded-lg text-slate-300 hover:text-[#E5C76B] hover:border-[#D4AF37]/40 transition"
            >
              Robots
            </a>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs px-3 py-2 border border-white/15 rounded-lg text-slate-200 hover:border-[#D4AF37]/50 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Live Site
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs px-3.5 py-2 bg-[#D4AF37] text-[#07090D] font-semibold rounded-lg hover:bg-[#E5C76B] transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="text-[11px] uppercase tracking-wider text-slate-400">Active Plots</span>
            <p className="text-2xl font-semibold text-white mt-1">{activeCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="text-[11px] uppercase tracking-wider text-slate-400">Sold Plots</span>
            <p className="text-2xl font-semibold text-slate-300 mt-1">{soldCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="text-[11px] uppercase tracking-wider text-slate-400">Published Guides</span>
            <p className="text-2xl font-semibold text-[#E5C76B] mt-1">{pubBlogsCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="text-[11px] uppercase tracking-wider text-slate-400">Website Leads</span>
            <p className="text-2xl font-semibold text-emerald-300 mt-1">{leads.length}</p>
          </div>
        </div>

        {statusMsg && (
          <div className="px-4 py-3 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#E5C76B] text-sm font-medium">
            {statusMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          <button
            onClick={() => setTab('properties')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'properties'
                ? 'bg-[#D4AF37] text-[#07090D]'
                : 'bg-white/[0.03] border border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" /> Properties ({properties.length})
          </button>
          <button
            onClick={() => setTab('blogs')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'blogs'
                ? 'bg-[#D4AF37] text-[#07090D]'
                : 'bg-white/[0.03] border border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" /> Blogs ({blogs.length})
          </button>
          <button
            onClick={() => setTab('leads')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'leads'
                ? 'bg-[#D4AF37] text-[#07090D]'
                : 'bg-white/[0.03] border border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" /> Leads ({leads.length})
          </button>
        </div>

        {/* PROPERTIES TAB */}
        {tab === 'properties' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveProperty}
              className="rounded-2xl border border-white/10 bg-[#0D1117] p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-white inline-flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#D4AF37]" />
                  {editingPropertyId ? 'Edit Property' : 'Add New Property'}
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={aiPropLoading}
                    onClick={handleGeneratePropertyCopy}
                    className="inline-flex items-center gap-1.5 text-xs bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#E5C76B] px-4 py-2 rounded-xl font-semibold hover:bg-[#D4AF37]/25 transition disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {aiPropLoading ? 'Generating...' : 'Generate Copy with AI'}
                  </button>
                  {editingPropertyId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPropertyId(null);
                        setPropForm(emptyProperty);
                        setRenderResult(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-3.5">
                <input
                  required
                  placeholder="Property Name *"
                  value={propForm.name}
                  onChange={(e) => setPropForm({ ...propForm, name: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Location (e.g., Tonk Road, Jaipur)"
                  value={propForm.location}
                  onChange={(e) => setPropForm({ ...propForm, location: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Price (e.g., Rs. 24,500 / sq. yd.)"
                  value={propForm.price}
                  onChange={(e) => setPropForm({ ...propForm, price: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Plot Size (e.g., 100 - 250 Sq. Yd.)"
                  value={propForm.plot_size}
                  onChange={(e) => setPropForm({ ...propForm, plot_size: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Tag (e.g., JDA & RERA Approved)"
                  value={propForm.tag}
                  onChange={(e) => setPropForm({ ...propForm, tag: e.target.value })}
                  className={inputCls}
                />
                <select
                  value={propForm.status}
                  onChange={(e) => setPropForm({ ...propForm, status: e.target.value })}
                  className={inputCls}
                >
                  <option value="Available">Available</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Sold">Sold</option>
                </select>
                <input
                  placeholder="Type (e.g., Residential Plot)"
                  value={propForm.type}
                  onChange={(e) => setPropForm({ ...propForm, type: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="RERA Number"
                  value={propForm.rera_number}
                  onChange={(e) => setPropForm({ ...propForm, rera_number: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Road Width (e.g., 40 ft)"
                  value={propForm.road_width}
                  onChange={(e) => setPropForm({ ...propForm, road_width: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Possession (e.g., Immediate)"
                  value={propForm.possession}
                  onChange={(e) => setPropForm({ ...propForm, possession: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Custom URL Slug (optional)"
                  value={propForm.slug}
                  onChange={(e) => setPropForm({ ...propForm, slug: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Google Maps URL"
                  value={propForm.map_url}
                  onChange={(e) => setPropForm({ ...propForm, map_url: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="flex flex-wrap gap-3 items-center">
                <input
                  placeholder="Cover Image URL (or upload a photo)"
                  value={propForm.image_url}
                  onChange={(e) => setPropForm({ ...propForm, image_url: e.target.value })}
                  className={`${inputCls} flex-1 min-w-[240px]`}
                />
                <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/[0.06] border border-white/15 text-slate-200 rounded-xl text-xs font-semibold cursor-pointer hover:border-[#D4AF37]/50 transition">
                  <Upload className="w-4 h-4" />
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

              {/* AI Plot-to-Home 3D Elevation Studio */}
              <div className="rounded-2xl border border-sky-400/25 bg-sky-500/[0.04] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                      <ImageIcon className="w-3.5 h-3.5" />
                      AI Plot-to-Home 3D Elevation Studio
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Generates a 16:9 villa/duplex concept saved straight into Supabase media/renders.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={renderStyle}
                    onChange={(e) => setRenderStyle(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#07090D] border border-white/10 text-xs text-white focus:outline-none focus:border-sky-400/60"
                  >
                    {ELEVATION_STYLES.map((styleOption) => (
                      <option key={styleOption} value={styleOption}>
                        {styleOption}
                      </option>
                    ))}
                  </select>

                  <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useSourceImage}
                      onChange={(e) => setUseSourceImage(e.target.checked)}
                      className="accent-[#D4AF37]"
                    />
                    Transform current cover photo (when set)
                  </label>

                  <button
                    type="button"
                    disabled={rendering}
                    onClick={handleRenderElevation}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-400 text-[#07090D] text-xs font-semibold hover:bg-sky-300 transition disabled:opacity-60 ml-auto"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {rendering ? 'Rendering (~10-20s)...' : 'Render 3D Elevation'}
                  </button>
                </div>

                {renderResult && (
                  <div className="rounded-xl border border-white/10 bg-[#07090D] p-3.5 space-y-3">
                    <img
                      src={renderResult.publicUrl}
                      alt="AI 3D elevation preview"
                      className="w-full max-h-72 object-cover rounded-lg border border-white/10"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        Model: {renderResult.model}
                        {renderResult.usedReferenceImage ? ' · Photo-guided' : ' · Spec-guided'}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleAddRenderToGallery}
                          className="text-xs px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#07090D] font-semibold hover:bg-[#E5C76B] transition"
                        >
                          Add to Gallery
                        </button>
                        <button
                          type="button"
                          onClick={handleUseRenderAsCover}
                          className="text-xs px-3 py-1.5 rounded-lg border border-[#D4AF37]/50 text-[#E5C76B] hover:bg-[#D4AF37]/15 transition"
                        >
                          Set as Cover
                        </button>
                        <a
                          href={renderResult.publicUrl}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-white/15 text-slate-200 hover:text-white"
                        >
                          <Download className="w-3.5 h-3.5" /> Open / Save
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {propForm.images.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">
                      Attached Gallery &amp; 3D Renders ({propForm.images.length})
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {propForm.images.map((imgUrl, idx) => (
                        <div
                          key={imgUrl}
                          className="relative group rounded-lg overflow-hidden border border-white/15"
                        >
                          <img
                            src={imgUrl}
                            alt={`Gallery ${idx + 1}`}
                            className="w-24 h-16 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(imgUrl)}
                            aria-label="Remove gallery image"
                            className="absolute top-1 right-1 p-0.5 rounded bg-black/75 text-white hover:bg-rose-600 transition"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <input
                placeholder="Amenities (comma-separated: Gated Entry, Park, Underground Electrification)"
                value={propForm.amenities}
                onChange={(e) => setPropForm({ ...propForm, amenities: e.target.value })}
                className={inputCls}
              />
              <textarea
                rows={4}
                placeholder="Property description & highlights (or click Generate Copy with AI above)"
                value={propForm.description}
                onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                className={inputCls}
              />

              <button
                type="submit"
                className="bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] font-semibold px-6 py-2.5 rounded-xl text-sm hover:brightness-110 transition"
              >
                {editingPropertyId ? 'Update Property' : 'Publish Property'}
              </button>
            </form>

            {socialKit && (
              <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/[0.06] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#E5C76B] inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> AI Social Media Copy Kit
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSocialKit(null)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Dismiss
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-[#0D1117] border border-white/10 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-emerald-300">
                        WhatsApp (Hinglish)
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(socialKit.whatsapp_hinglish)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-emerald-400 hover:underline"
                        >
                          Send
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyText('wa', socialKit.whatsapp_hinglish)}
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-white/15 rounded-lg text-slate-200"
                        >
                          {copiedKey === 'wa' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          {copiedKey === 'wa' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-line">{socialKit.whatsapp_hinglish}</p>
                  </div>

                  <div className="rounded-xl bg-[#0D1117] border border-white/10 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-sky-400">Facebook Post</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText('fb', socialKit.facebook_post)}
                        className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-white/15 rounded-lg text-slate-200"
                      >
                        {copiedKey === 'fb' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === 'fb' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-line">{socialKit.facebook_post}</p>
                  </div>

                  <div className="rounded-xl bg-[#0D1117] border border-white/10 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-[#E5C76B]">Instagram Caption</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText('ig', socialKit.instagram_caption)}
                        className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-white/15 rounded-lg text-slate-200"
                      >
                        {copiedKey === 'ig' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === 'ig' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-line">{socialKit.instagram_caption}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {properties.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-white/10 bg-[#0D1117] p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex gap-3.5">
                    {p.image_url && (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-24 h-20 object-cover rounded-xl border border-white/10 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-white truncate">{p.name}</h3>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                            p.status === 'Sold'
                              ? 'bg-rose-500/15 text-rose-300 border border-rose-400/30'
                              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                          }`}
                        >
                          {p.status || 'Available'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{p.location}</p>
                      <p className="text-sm font-semibold text-[#E5C76B] mt-1.5">
                        {p.price || 'On Request'}
                        {Array.isArray(p.images) && p.images.length > 0 && (
                          <span className="text-[11px] font-normal text-sky-300 ml-2">
                            +{p.images.length} gallery
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                    <a
                      href={getWhatsAppShareUrl(p)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 px-2.5 py-1.5 rounded-lg font-medium"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                    <a
                      href={getFacebookShareUrl(p)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-sky-500/15 border border-sky-400/30 text-sky-300 px-2.5 py-1.5 rounded-lg font-medium"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Facebook
                    </a>
                    <Link
                      href={`/property/${p.slug}`}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 border border-white/15 rounded-lg text-slate-300 hover:text-[#E5C76B]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open
                    </Link>
                    <button
                      onClick={() => handleTogglePropertyStatus(p)}
                      className="text-xs px-2.5 py-1.5 border border-white/15 rounded-lg text-slate-300 hover:text-white"
                    >
                      Mark {p.status === 'Sold' ? 'Available' : 'Sold'}
                    </button>
                    <button
                      onClick={() => handleEditProperty(p)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 border border-white/15 rounded-lg text-slate-300 hover:text-white"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProperty(p.id)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 text-rose-300 border border-rose-400/30 rounded-lg ml-auto hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
              className="rounded-2xl border border-white/10 bg-[#0D1117] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white inline-flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#D4AF37]" />
                  {editingBlogId ? 'Edit Article' : 'Publish Blog / Market Guide'}
                </h2>
                {editingBlogId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBlogId(null);
                      setBlogForm(emptyBlog);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5 p-3.5 rounded-xl bg-white/[0.03] border border-[#D4AF37]/30">
                <input
                  placeholder='AI Blog Topic (e.g., "Ring Road corridor outlook in Jaipur")'
                  value={aiBlogTopic}
                  onChange={(e) => setAiBlogTopic(e.target.value)}
                  className={`${inputCls} flex-1 min-w-[240px]`}
                />
                <button
                  type="button"
                  disabled={aiBlogLoading}
                  onClick={handleGenerateBlogDraft}
                  className="inline-flex items-center gap-1.5 bg-[#D4AF37] text-[#07090D] px-4 py-2 rounded-xl text-xs font-semibold hover:bg-[#E5C76B] transition disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {aiBlogLoading ? 'Drafting...' : 'Draft Blog with AI'}
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-3.5">
                <input
                  required
                  placeholder="Post Title *"
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className={`${inputCls} md:col-span-2`}
                />
                <select
                  value={blogForm.status}
                  onChange={(e) => setBlogForm({ ...blogForm, status: e.target.value })}
                  className={inputCls}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
                <input
                  placeholder="Category"
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Date Label (e.g., Dec 2026)"
                  value={blogForm.date_label}
                  onChange={(e) => setBlogForm({ ...blogForm, date_label: e.target.value })}
                  className={inputCls}
                />
                <input
                  placeholder="Read Time (e.g., 4 min read)"
                  value={blogForm.read_time}
                  onChange={(e) => setBlogForm({ ...blogForm, read_time: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="flex flex-wrap gap-3 items-center">
                <input
                  placeholder="Cover Image URL"
                  value={blogForm.img}
                  onChange={(e) => setBlogForm({ ...blogForm, img: e.target.value })}
                  className={`${inputCls} flex-1 min-w-[240px]`}
                />
                <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/[0.06] border border-white/15 text-slate-200 rounded-xl text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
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
                className={inputCls}
              />
              <textarea
                rows={6}
                placeholder="Full article content"
                value={blogForm.content}
                onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                className={inputCls}
              />
              <input
                placeholder="Tags (comma-separated: JDA, Ring Road, Jaipur)"
                value={blogForm.tags}
                onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                className={inputCls}
              />

              <button
                type="submit"
                className="bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] font-semibold px-6 py-2.5 rounded-xl text-sm hover:brightness-110 transition"
              >
                {editingBlogId ? 'Update Post' : 'Save Post'}
              </button>
            </form>

            <div className="space-y-3">
              {blogs.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-white/10 bg-[#0D1117] p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-[#D4AF37]">
                      {b.category} · {b.status}
                    </span>
                    <h3 className="font-semibold text-white">{b.title}</h3>
                    <p className="text-xs text-slate-400 truncate">{b.excerpt}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/blog/${b.slug}`}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 border border-white/15 rounded-lg text-slate-300 hover:text-[#E5C76B]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </Link>
                    <button
                      onClick={() => handleEditBlog(b)}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 border border-white/15 rounded-lg text-slate-300 hover:text-white"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteBlog(b.id)}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 text-rose-300 border border-rose-400/30 rounded-lg hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LEADS TAB */}
        {tab === 'leads' && (
          <div className="rounded-2xl border border-white/10 bg-[#0D1117] overflow-hidden">
            {leads.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-400">
                No website leads captured yet. Enquiries submitted on the homepage, AI Advisor, or plot pages appear here live.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white/[0.03] border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Interest</th>
                      <th className="px-4 py-3">Source</th>
                      <th className="px-4 py-3">Message</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leads.map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-3 font-medium text-white">{l.name}</td>
                        <td className="px-4 py-3 text-slate-300">{l.phone}</td>
                        <td className="px-4 py-3 text-[#E5C76B]">{l.interest || '-'}</td>
                        <td className="px-4 py-3 text-xs text-slate-400">{l.source || 'website'}</td>
                        <td className="px-4 py-3 text-slate-400 max-w-xs truncate">
                          {l.message || '-'}
                        </td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          <a
                            href={getLeadWhatsAppUrl(l.phone, l.name)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 px-2.5 py-1.5 rounded-lg font-medium"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> Reply
                          </a>
                          <button
                            onClick={() => handleDeleteLead(l.id)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 text-rose-300 border border-rose-400/30 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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