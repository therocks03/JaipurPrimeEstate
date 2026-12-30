'use client';

import AdminFlyerImporter, { type AppliedFlyerData } from '@/components/AdminFlyerImporter';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import {
  BarChart3,
  Megaphone,
  ScrollText,
  RefreshCw,
  Building2,
  Calendar,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Edit3,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  KeyRound,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import AdminAnalyticsTab from '@/components/AdminAnalyticsTab';
import AdminCampaignTab from '@/components/AdminCampaignTab';

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';
const SITE_URL = 'ht' + 'tps://www.jaipurprimeestate.com';
const WA_ORIGIN = 'ht' + 'tps://wa.me';
const FB_SHARE_URL = 'ht' + 'tps://www.facebook.com/sharer/sharer.php';

const ELEVATION_STYLES = [
  'Contemporary Duplex (G+1)',
  'Jaipur Modern Courtyard Villa',
  'Dual-Unit Rental-Ready Floors',
  'Luxury Corner Villa Elevation',
];

const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Visit Scheduled',
  'Negotiating',
  'Closed',
  'Not Interested',
] as const;

type LeadStatus = (typeof LEAD_STATUSES)[number];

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
  status: string | null;
  follow_up_date: string | null;
  admin_notes: string | null;
  created_at: string;
}

interface LeadDraft {
  follow_up_date: string;
  admin_notes: string;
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

type Tab = 'properties' | 'blogs' | 'leads' | 'analytics' | 'campaigns';

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function csvCell(val: unknown): string {
  const s = String(val ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'New':
      return 'bg-sky-500/15 text-sky-700 border-sky-300';
    case 'Contacted':
      return 'bg-[#D4AF37]/15 text-[#8C6812] border-[#D4AF37]/40';
    case 'Visit Scheduled':
      return 'bg-violet-500/15 text-violet-700 border-violet-300';
    case 'Negotiating':
      return 'bg-amber-500/15 text-amber-800 border-amber-300';
    case 'Closed':
      return 'bg-emerald-500/15 text-emerald-700 border-emerald-300';
    default:
      return 'bg-stone-100 text-slate-600 border-stone-200';
  }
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
  'w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/70';

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [todayStr, setTodayStr] = useState('');
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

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
  const [leadDrafts, setLeadDrafts] = useState<Record<number, LeadDraft>>({});
  const [leadFilter, setLeadFilter] = useState<'All' | 'Due' | LeadStatus>('All');
  const [leadQuery, setLeadQuery] = useState('');
  const [savingLeadId, setSavingLeadId] = useState<number | null>(null);
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [refreshingCache, setRefreshingCache] = useState(false);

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
    if (lRes.data) {
      const leadRows = lRes.data as LeadRow[];
      setLeads(leadRows);
      const nextDrafts: Record<number, LeadDraft> = {};
      for (const row of leadRows) {
        nextDrafts[row.id] = {
          follow_up_date: row.follow_up_date || '',
          admin_notes: row.admin_notes || '',
        };
      }
      setLeadDrafts(nextDrafts);
    }
  }, [supabase]);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user ?? null);
      const now = new Date();
      setTodayStr(now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0'));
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
    setResetNotice('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setLoginError(error.message);
    else setPassword('');
  };

  const handleForgotPassword = async () => {
    setLoginError('');
    setResetNotice('');
    setResetBusy(true);
    const redirectTo = `${window.location.origin}/auth/confirm?next=/admin/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim() || ADMIN_EMAIL, {
      redirectTo,
    });
    setResetBusy(false);

    if (error) {
      setLoginError(error.message);
      return;
    }

    setResetNotice(
      'Recovery email sent. Open the latest link in this same browser (Supabase limits built-in resets to ~2/hour).'
    );
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setProperties([]);
    setBlogs([]);
    setLeads([]);
    setLeadDrafts({});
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

  const uploadFlyerImage = async (file: File): Promise<string> => {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const filePath = `properties/${Date.now()}-${cleanName}`;
    const { error } = await supabase.storage.from('media').upload(filePath, file);
    if (error) {
      throw new Error(error.message);
    }
    const { data } = supabase.storage.from('media').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleApplyFlyer = (data: AppliedFlyerData) => {
    setPropForm((prev) => ({
      ...prev,
      slug: data.slug || prev.slug || slugify(data.name || prev.name),
      name: data.name || prev.name,
      type: data.type || prev.type,
      price: data.price || prev.price,
      plot_size: data.plot_size || prev.plot_size,
      location: data.location || prev.location,
      tag: data.tag || prev.tag,
      rera_number: data.rera_number || prev.rera_number,
      road_width: data.road_width || prev.road_width,
      possession: data.possession || prev.possession,
      map_url: data.map_url || prev.map_url,
      description: data.description || prev.description,
      image_url: data.image_url || prev.image_url,
      amenities: data.amenities.length > 0 ? data.amenities.join(', ') : prev.amenities,
      images: data.extra_images.length > 0 ? Array.from(new Set([...(Array.isArray(prev.images) ? prev.images : []), ...data.extra_images])) : prev.images,
    }));
    showMessage(
      data.missing_fields.length > 0
        ? `Flyer loaded! Please fill remaining fields (${data.missing_fields.slice(0, 4).join(', ')}${data.missing_fields.length > 4 ? '...' : ''}) and click Publish Property.`
        : 'All flyer details loaded! Double-check prices/RERA and click Publish Property.'
    );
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
    void fetch('/api/revalidate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tags: ['properties'] }) }).catch(() => {});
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

  const handleUpdateLeadStatus = async (leadId: number, nextStatus: LeadStatus) => {
    const { error } = await supabase
      .from('leads')
      .update({ status: nextStatus })
      .eq('id', leadId);

    if (error) {
      showMessage(`Status update failed: ${error.message}. Run Step 1 SQL to enable CRM columns & policy.`);
      return;
    }

    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l))
    );
    showMessage(`Lead marked as ${nextStatus}.`);
  };

  const handleSaveLeadDetails = async (leadId: number) => {
    const draft = leadDrafts[leadId] || { follow_up_date: '', admin_notes: '' };
    setSavingLeadId(leadId);
    const { error } = await supabase
      .from('leads')
      .update({
        follow_up_date: draft.follow_up_date || null,
        admin_notes: draft.admin_notes.trim() || null,
      })
      .eq('id', leadId);
    setSavingLeadId(null);

    if (error) {
      showMessage(`Save failed: ${error.message}. Run Step 1 SQL to enable CRM columns & policy.`);
      return;
    }

    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              follow_up_date: draft.follow_up_date || null,
              admin_notes: draft.admin_notes.trim() || null,
            }
          : l
      )
    );
    showMessage('Lead follow-up & notes saved.');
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

  const handleRefreshCache = async () => {
    setRefreshingCache(true);
    try {
      const res = await fetch('/api/revalidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags: ['properties', 'blogs'] }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showMessage(`Cache Refresh: ${data.error || 'Could not refresh live cache.'}`);
        return;
      }
      showMessage('Live cache refresh triggered for plots & buyer guides.');
    } catch {
      showMessage('Network error contacting /api/revalidate.');
    } finally {
      setRefreshingCache(false);
    }
  };

  const handleSyncLeadsToSheets = async () => {
    setSyncingSheets(true);
    try {
      const res = await fetch('/api/sheets-sync', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showMessage(`Sheets Sync: ${data.error || 'Could not sync leads.'}`);
        return;
      }
      showMessage(
        `Synced to Google Sheet: ${Number(data.added ?? 0)} added, ${Number(data.skipped ?? 0)} already present.`
      );
    } catch {
      showMessage('Network error contacting /api/sheets-sync.');
    } finally {
      setSyncingSheets(false);
    }
  };

  const handleExportLeadsCsv = () => {
    const headers = [
      'Name',
      'Phone',
      'Status',
      'Interest',
      'Source',
      'Follow-Up Date',
      'Message',
      'Admin Notes',
      'Created At',
    ];
    const rows = filteredLeads.map((l) =>
      [
        l.name,
        l.phone,
        l.status || 'New',
        l.interest || '',
        l.source || 'website',
        l.follow_up_date || '',
        l.message || '',
        l.admin_notes || '',
        l.created_at ? new Date(l.created_at).toLocaleString('en-IN') : '',
      ]
        .map(csvCell)
        .join(',')
    );
    const csv = [headers.map(csvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jaipur-primeestate-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showMessage(`Exported ${filteredLeads.length} lead${filteredLeads.length === 1 ? '' : 's'} to CSV.`);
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
    return `${WA_ORIGIN}/?text=${encodeURIComponent(text)}`;
  };

  const getFacebookShareUrl = (p: PropertyRow) => {
    const url = `${SITE_URL}/property/${p.slug}`;
    return `${FB_SHARE_URL}?u=${encodeURIComponent(url)}`;
  };

  const getLeadWhatsAppUrl = (l: LeadRow) => {
    const digits = l.phone.replace(/\D/g, '');
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    const interestNote = l.interest ? ` regarding ${l.interest}` : ' about verified JDA/RERA plots in Jaipur';
    const msg = `Namaste ${l.name}, this is Mr. Kedar Kholiya from Jaipur PrimeEstate following up${interestNote}. When would be a convenient time for a quick call or site visit?`;
    return `${WA_ORIGIN}/${normalized}?text=${encodeURIComponent(msg)}`;
  };

  const activeCount = properties.filter((p) => p.status !== 'Sold').length;
  const soldCount = properties.filter((p) => p.status === 'Sold').length;
  const pubBlogsCount = blogs.filter((b) => b.status === 'published').length;
  const newLeadsCount = leads.filter((l) => (l.status || 'New') === 'New').length;
  // todayStr is populated in useEffect to avoid Next.js prerender current-time errors
  const dueFollowUpsCount = leads.filter(
    (l) =>
      l.follow_up_date &&
      todayStr !== '' && l.follow_up_date <= todayStr &&
      l.status !== 'Closed' &&
      l.status !== 'Not Interested'
  ).length;

  const filteredLeads = leads.filter((l) => {
    const currentStatus = l.status || 'New';
    if (leadFilter === 'Due') {
      const due = Boolean(
        l.follow_up_date &&
          todayStr !== '' &&
          l.follow_up_date <= todayStr &&
          currentStatus !== 'Closed' &&
          currentStatus !== 'Not Interested'
      );
      if (!due) return false;
    } else if (leadFilter !== 'All' && currentStatus !== leadFilter) {
      return false;
    }
    const q = leadQuery.trim().toLowerCase();
    if (!q) return true;
    return [l.name, l.phone, l.interest, l.message, l.source, l.admin_notes]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center text-sm text-slate-600">
        Loading command center...
      </div>
    );
  }

  if (!user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-[#D4AF37]/40 bg-white p-8 shadow-2xl shadow-stone-300/60">
          <div className="text-center mb-6">
            <span className="inline-flex w-10 h-10 rounded-xl bg-gradient-to-br from-[#E5C76B] to-[#9E7B23] text-[#07090D] font-bold text-sm items-center justify-center mb-3">
              JP
            </span>
            <h1 className="text-2xl font-semibold text-slate-900">Jaipur PrimeEstate</h1>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A7418] mt-1">
              AI Command Center
            </p>
          </div>

          {user && user.email !== ADMIN_EMAIL && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-300 text-xs text-rose-700">
              Signed in as {user.email}. Please sign in with {ADMIN_EMAIL}.
              <button onClick={handleLogout} className="block mt-2 underline font-semibold">
                Sign out
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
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
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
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
            {loginError && <p className="text-xs text-rose-700">{loginError}</p>}
            {resetNotice && (
              <p className="text-xs text-emerald-700 leading-relaxed">{resetNotice}</p>
            )}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] font-semibold py-3 rounded-xl hover:brightness-110 transition text-sm"
            >
              Sign In
            </button>
          </form>

          <div className="flex items-center justify-between text-xs mt-5 pt-4 border-t border-stone-200">
            <button
              type="button"
              disabled={resetBusy}
              onClick={handleForgotPassword}
              className="inline-flex items-center gap-1 text-[#8C6812] hover:underline disabled:opacity-60"
            >
              <KeyRound className="w-3.5 h-3.5" />
              {resetBusy ? 'Sending...' : 'Forgot Password?'}
            </button>
            <Link href="/" className="text-slate-600 hover:text-slate-900 underline">
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-lg font-semibold text-[#8C6812]">Jaipur PrimeEstate Command Center</p>
            <p className="text-xs text-slate-600">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/plots"
              className="inline-flex items-center gap-1 text-xs px-3 py-2 border border-stone-200 rounded-lg text-slate-700 hover:text-[#8C6812] hover:border-[#D4AF37]/40 transition"
            >
              <MapPin className="w-3.5 h-3.5" /> Corridors
            </Link>
            <button
              type="button"
              disabled={refreshingCache}
              onClick={handleRefreshCache}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-slate-700 hover:border-[#D4AF37]/70 hover:text-[#8C6812] transition disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingCache ? 'animate-spin' : ''}`} />
              {refreshingCache ? 'Refreshing...' : 'Refresh Cache'}
            </button>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="text-xs px-3 py-2 border border-stone-200 rounded-lg text-slate-700 hover:text-[#8C6812] hover:border-[#D4AF37]/40 transition"
            >
              Sitemap
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noreferrer"
              className="text-xs px-3 py-2 border border-stone-200 rounded-lg text-slate-700 hover:text-[#8C6812] hover:border-[#D4AF37]/40 transition"
            >
              Robots
            </a>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs px-3 py-2 border border-stone-300 rounded-lg text-slate-800 hover:border-[#D4AF37]/50 transition"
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
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-4">
            <span className="text-[11px] uppercase tracking-wider text-slate-600">Active Plots</span>
            <p className="text-2xl font-semibold text-slate-900 mt-1">{activeCount}</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-4">
            <span className="text-[11px] uppercase tracking-wider text-slate-600">Sold Plots</span>
            <p className="text-2xl font-semibold text-slate-700 mt-1">{soldCount}</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-4">
            <span className="text-[11px] uppercase tracking-wider text-slate-600">Published Guides</span>
            <p className="text-2xl font-semibold text-[#8C6812] mt-1">{pubBlogsCount}</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-4">
            <span className="text-[11px] uppercase tracking-wider text-slate-600">New Leads</span>
            <p className="text-2xl font-semibold text-sky-700 mt-1">{newLeadsCount}</p>
          </div>
          <button type="button" onClick={() => { setTab('leads'); setLeadFilter('Due'); }} className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-4 text-left w-full cursor-pointer hover:border-[#D4AF37]/70 transition">
            <span className="text-[11px] uppercase tracking-wider text-slate-600">Follow-Ups Due</span>
            <p
              className={`text-2xl font-semibold mt-1 ${
                dueFollowUpsCount > 0 ? 'text-amber-800' : 'text-emerald-700'
              }`}
            >
              {dueFollowUpsCount}
            </p>
          </button>
        </div>

        {statusMsg && (
          <div className="px-4 py-3 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#8C6812] text-sm font-medium">
            {statusMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
          <button
            onClick={() => setTab('properties')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'properties'
                ? 'bg-[#D4AF37] text-[#07090D]'
                : 'bg-[#F4F0E8] border border-stone-200 text-slate-700 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" /> Properties ({properties.length})
          </button>
          <button
            onClick={() => setTab('blogs')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'blogs'
                ? 'bg-[#D4AF37] text-[#07090D]'
                : 'bg-[#F4F0E8] border border-stone-200 text-slate-700 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" /> Blogs ({blogs.length})
          </button>
          <button
            onClick={() => setTab('leads')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'leads'
                ? 'bg-[#D4AF37] text-[#07090D]'
                : 'bg-[#F4F0E8] border border-stone-200 text-slate-700 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" /> Leads CRM ({leads.length})
          </button>
          <button
            onClick={() => setTab('analytics')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'analytics'
                ? 'bg-[#D4AF37] text-[#07090D]'
                : 'bg-white border border-stone-200 text-slate-700 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Analytics
          </button>
          <button
            onClick={() => setTab('campaigns')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'campaigns'
                ? 'bg-[#D4AF37] text-[#07090D]'
                : 'bg-white border border-stone-200 text-slate-700 hover:text-slate-900'
            }`}
          >
            <Megaphone className="w-4 h-4" /> Campaigns
          </button>
          <Link
            href="/admin/scripts"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition bg-white border border-stone-200 text-slate-700 hover:border-[#D4AF37]/70 hover:text-[#8C6812]"
          >
            <ScrollText className="w-4 h-4" /> Scripts
          </Link>
        </div>

        {/* PROPERTIES TAB */}
        {tab === 'properties' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveProperty}
              className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5"
            >
              <div className="col-span-full">
                <AdminFlyerImporter uploadFile={uploadFlyerImage} onApply={handleApplyFlyer} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#9A7418]" />
                  {editingPropertyId ? 'Edit Property' : 'Add New Property'}
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={aiPropLoading}
                    onClick={handleGeneratePropertyCopy}
                    className="inline-flex items-center gap-1.5 text-xs bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#8C6812] px-4 py-2 rounded-xl font-semibold hover:bg-[#D4AF37]/25 transition disabled:opacity-60"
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
                      className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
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
                <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-100 border border-stone-300 text-slate-800 rounded-xl text-xs font-semibold cursor-pointer hover:border-[#D4AF37]/50 transition">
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
              <div className="rounded-2xl border border-sky-200 bg-sky-500/[0.04] p-4 space-y-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                    <ImageIcon className="w-3.5 h-3.5" />
                    AI Plot-to-Home 3D Elevation Studio
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Requires Paid Tier billing on your Gemini API key (otherwise generate in Gemini web app and upload via Upload Photo).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={renderStyle}
                    onChange={(e) => setRenderStyle(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-xs text-slate-900 focus:outline-none focus:border-sky-400/60"
                  >
                    {ELEVATION_STYLES.map((styleOption) => (
                      <option key={styleOption} value={styleOption}>
                        {styleOption}
                      </option>
                    ))}
                  </select>

                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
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
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3.5 space-y-3">
                    <img
                      src={renderResult.publicUrl}
                      alt="AI 3D elevation preview"
                      className="w-full max-h-72 object-cover rounded-lg border border-stone-200"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-600">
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
                          className="text-xs px-3 py-1.5 rounded-lg border border-[#D4AF37]/50 text-[#8C6812] hover:bg-[#D4AF37]/15 transition"
                        >
                          Set as Cover
                        </button>
                        <a
                          href={renderResult.publicUrl}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-stone-300 text-slate-800 hover:text-slate-900"
                        >
                          <Download className="w-3.5 h-3.5" /> Open / Save
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {propForm.images.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-stone-200">
                    <p className="text-[11px] uppercase tracking-wider text-slate-600">
                      Attached Gallery &amp; 3D Renders ({propForm.images.length})
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {propForm.images.map((imgUrl, idx) => (
                        <div
                          key={imgUrl}
                          className="relative group rounded-lg overflow-hidden border border-stone-300"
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
                  <h3 className="text-sm font-semibold text-[#8C6812] inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> AI Social Media Copy Kit
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSocialKit(null)}
                    className="text-xs text-slate-600 hover:text-slate-900"
                  >
                    Dismiss
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-emerald-700">
                        WhatsApp (Hinglish)
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href={`${WA_ORIGIN}/?text=${encodeURIComponent(socialKit.whatsapp_hinglish)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-emerald-700 hover:underline"
                        >
                          Send
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyText('wa', socialKit.whatsapp_hinglish)}
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-stone-300 rounded-lg text-slate-800"
                        >
                          {copiedKey === 'wa' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          {copiedKey === 'wa' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-line">{socialKit.whatsapp_hinglish}</p>
                  </div>

                  <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-sky-700">Facebook Post</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText('fb', socialKit.facebook_post)}
                        className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-stone-300 rounded-lg text-slate-800"
                      >
                        {copiedKey === 'fb' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === 'fb' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-line">{socialKit.facebook_post}</p>
                  </div>

                  <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-[#8C6812]">Instagram Caption</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText('ig', socialKit.instagram_caption)}
                        className="inline-flex items-center gap-1 text-xs px-2 py-1 border border-stone-300 rounded-lg text-slate-800"
                      >
                        {copiedKey === 'ig' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === 'ig' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-line">{socialKit.instagram_caption}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {properties.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-stone-200 bg-white p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex gap-3.5">
                    {p.image_url && (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-24 h-20 object-cover rounded-xl border border-stone-200 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900 truncate">{p.name}</h3>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                            p.status === 'Sold'
                              ? 'bg-rose-500/15 text-rose-700 border border-rose-300'
                              : 'bg-emerald-500/15 text-emerald-700 border border-emerald-300'
                          }`}
                        >
                          {p.status || 'Available'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 truncate mt-0.5">{p.location}</p>
                      <p className="text-sm font-semibold text-[#8C6812] mt-1.5">
                        {p.price || 'On Request'}
                        {Array.isArray(p.images) && p.images.length > 0 && (
                          <span className="text-[11px] font-normal text-sky-700 ml-2">
                            +{p.images.length} gallery
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-200">
                    <a
                      href={getWhatsAppShareUrl(p)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-emerald-500/15 border border-emerald-300 text-emerald-700 px-2.5 py-1.5 rounded-lg font-medium"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                    <a
                      href={getFacebookShareUrl(p)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-sky-500/15 border border-sky-300 text-sky-700 px-2.5 py-1.5 rounded-lg font-medium"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Facebook
                    </a>
                    <Link
                      href={`/property/${p.slug}`}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 border border-stone-300 rounded-lg text-slate-700 hover:text-[#8C6812]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open
                    </Link>
                    <button
                      onClick={() => handleTogglePropertyStatus(p)}
                      className="text-xs px-2.5 py-1.5 border border-stone-300 rounded-lg text-slate-700 hover:text-slate-900"
                    >
                      Mark {p.status === 'Sold' ? 'Available' : 'Sold'}
                    </button>
                    <button
                      onClick={() => handleEditProperty(p)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 border border-stone-300 rounded-lg text-slate-700 hover:text-slate-900"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProperty(p.id)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 text-rose-700 border border-rose-300 rounded-lg ml-auto hover:bg-rose-500/10"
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
              className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#9A7418]" />
                  {editingBlogId ? 'Edit Article' : 'Publish Blog / Market Guide'}
                </h2>
                {editingBlogId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBlogId(null);
                      setBlogForm(emptyBlog);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5 p-3.5 rounded-xl bg-[#F4F0E8] border border-[#D4AF37]/30">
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
                <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-100 border border-stone-300 text-slate-800 rounded-xl text-xs font-semibold cursor-pointer">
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
                  className="rounded-2xl border border-stone-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-[#9A7418]">
                      {b.category} · {b.status}
                    </span>
                    <h3 className="font-semibold text-slate-900">{b.title}</h3>
                    <p className="text-xs text-slate-600 truncate">{b.excerpt}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/blog/${b.slug}`}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 border border-stone-300 rounded-lg text-slate-700 hover:text-[#8C6812]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </Link>
                    <button
                      onClick={() => handleEditBlog(b)}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 border border-stone-300 rounded-lg text-slate-700 hover:text-slate-900"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteBlog(b.id)}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 text-rose-700 border border-rose-300 rounded-lg hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LEADS CRM TAB */}
        {tab === 'leads' && (
          <div className="space-y-4">
            {/* Search, Filter Pills & CSV Export */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    placeholder="Search buyer name, phone, plot, source, or note..."
                    value={leadQuery}
                    onChange={(e) => setLeadQuery(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-stone-200 text-xs text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/70"
                  />
                </div>
                <button
                  type="button"
                  disabled={syncingSheets || leads.length === 0}
                  onClick={handleSyncLeadsToSheets}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  {syncingSheets ? 'Syncing...' : 'Sync Google Sheet'}
                </button>
                <button
                  type="button"
                  disabled={filteredLeads.length === 0}
                  onClick={handleExportLeadsCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#8C6812] text-xs font-semibold hover:bg-[#D4AF37]/25 transition disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV ({filteredLeads.length})
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['All', 'Due', ...LEAD_STATUSES] as const).map((statusOption) => {
                  const count =
                    statusOption === 'All'
                      ? leads.length
                      : statusOption === 'Due'
                      ? dueFollowUpsCount
                      : leads.filter((l) => (l.status || 'New') === statusOption).length;
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      onClick={() => setLeadFilter(statusOption)}
                      className={`text-[11px] px-3 py-1.5 rounded-full border font-medium transition ${
                        leadFilter === statusOption
                          ? 'bg-[#D4AF37] text-[#07090D] border-[#D4AF37]'
                          : 'bg-[#F4F0E8] text-slate-700 border-stone-200 hover:border-[#D4AF37]/40'
                      }`}
                    >
                      {statusOption} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredLeads.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-slate-600">
                No matching leads found. Enquiries from your homepage, AI Advisor, and corridor
                pages appear here live.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLeads.map((l) => {
                  const currentStatus = (l.status || 'New') as LeadStatus;
                  const draft = leadDrafts[l.id] || {
                    follow_up_date: l.follow_up_date || '',
                    admin_notes: l.admin_notes || '',
                  };
                  const isDue = Boolean(
                    l.follow_up_date &&
                      todayStr !== '' && l.follow_up_date <= todayStr &&
                      currentStatus !== 'Closed' &&
                      currentStatus !== 'Not Interested'
                  );

                  return (
                    <div
                      key={l.id}
                      className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-slate-900">{l.name}</h3>
                            <span
                              className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${statusBadgeClass(
                                currentStatus
                              )}`}
                            >
                              {currentStatus}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-slate-600">
                              {l.source || 'website'}
                            </span>
                            {isDue && (
                              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-300 text-amber-800 font-semibold">
                                <Calendar className="w-3 h-3" /> Follow-up due
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-700">
                            {l.phone}
                            {l.interest ? ` · ${l.interest}` : ''}
                            {l.created_at
                              ? ` · ${new Date(l.created_at).toLocaleDateString('en-IN')}`
                              : ''}
                          </p>
                          {l.message && (
                            <p className="text-xs text-slate-600 leading-relaxed pt-1">
                              {l.message}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={currentStatus}
                            onChange={(e) =>
                              handleUpdateLeadStatus(l.id, e.target.value as LeadStatus)
                            }
                            aria-label="Lead status"
                            className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-stone-300 text-xs text-slate-900 focus:outline-none focus:border-[#D4AF37]/70"
                          >
                            {LEAD_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <a
                            href={getLeadWhatsAppUrl(l)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs bg-emerald-500/15 border border-emerald-300 text-emerald-700 px-3 py-1.5 rounded-lg font-medium hover:bg-emerald-500/25 transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> Reply
                          </a>
                          <button
                            onClick={() => handleDeleteLead(l.id)}
                            aria-label="Delete lead"
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 text-rose-700 border border-rose-300 rounded-lg hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Follow-up date & private notes */}
                      <div className="grid md:grid-cols-12 gap-2.5 pt-3 border-t border-stone-200">
                        <div className="md:col-span-3">
                          <label className="block text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                            Follow-Up Date
                          </label>
                          <input
                            type="date"
                            value={draft.follow_up_date}
                            onChange={(e) =>
                              setLeadDrafts((prev) => ({
                                ...prev,
                                [l.id]: {
                                  ...draft,
                                  follow_up_date: e.target.value,
                                },
                              }))
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#FAF8F4] border border-stone-200 text-xs text-slate-900 focus:outline-none focus:border-[#D4AF37]/70"
                          />
                        </div>
                        <div className="md:col-span-7">
                          <label className="block text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                            Call / Visit Notes
                          </label>
                          <input
                            type="text"
                            placeholder="e.g., Sunday 11 AM site visit confirmed; prefers 150 sq yd corner plot"
                            value={draft.admin_notes}
                            onChange={(e) =>
                              setLeadDrafts((prev) => ({
                                ...prev,
                                [l.id]: {
                                  ...draft,
                                  admin_notes: e.target.value,
                                },
                              }))
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#FAF8F4] border border-stone-200 text-xs text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/70"
                          />
                        </div>
                        <div className="md:col-span-2 flex items-end">
                          <button
                            type="button"
                            disabled={savingLeadId === l.id}
                            onClick={() => handleSaveLeadDetails(l.id)}
                            className="w-full py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold text-slate-900 hover:border-[#D4AF37]/50 hover:text-[#8C6812] transition disabled:opacity-60"
                          >
                            {savingLeadId === l.id ? 'Saving...' : 'Save Note'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {/* ANALYTICS TAB */}
        {tab === 'analytics' && <AdminAnalyticsTab />}
        {tab === 'campaigns' && <AdminCampaignTab properties={properties} leads={leads} />}
      </main>
    </div>
  );
}