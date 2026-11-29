import React, { useState } from 'react';
import { X, Plus, Trash2, Edit3, ExternalLink, Database, Check, Loader2, Sparkles } from 'lucide-react';
import api from '../services/api';

const ManageLinksModal = ({ consoleData, onClose, onRefreshConsoles }) => {
  const [links, setLinks] = useState(consoleData.gameLinks || []);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    embedUrl: '',
    genre: 'Action',
    rating: 4.9,
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      title: '',
      embedUrl: '',
      genre: 'Action',
      rating: 4.9,
      description: '',
    });
    setErrorMsg('');
    setIsAdding(true);
  };

  const handleOpenEdit = (link) => {
    setEditingId(link.id);
    setFormData({
      title: link.title || '',
      embedUrl: link.embedUrl || '',
      genre: link.genre || 'Action',
      rating: link.rating || 4.9,
      description: link.description || '',
    });
    setErrorMsg('');
    setIsAdding(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.embedUrl.trim()) {
      setErrorMsg('Judul game dan Embed URL wajib diisi.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      if (editingId) {
        const res = await api.put(`/consoles/links/${editingId}`, formData);
        if (res.data.success) {
          setLinks(links.map((l) => (l.id === editingId ? res.data.gameLink : l)));
        }
      } else {
        const res = await api.post('/consoles/links', {
          ...formData,
          consoleId: consoleData.id,
        });
        if (res.data.success) {
          setLinks([...links, res.data.gameLink]);
        }
      }

      setIsAdding(false);
      if (onRefreshConsoles) onRefreshConsoles();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal menyimpan link game ke MySQL.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (linkId) => {
    if (!window.confirm('Hapus link game ini dari database MySQL?')) return;
    try {
      await api.delete(`/consoles/links/${linkId}`);
      setLinks(links.filter((l) => l.id !== linkId));
      if (onRefreshConsoles) onRefreshConsoles();
    } catch (err) {
      alert('Gagal menghapus link dari database.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in select-none"
      onClick={onClose}
    >
      <div
        className="glass-panel-glow max-w-2xl w-full rounded-3xl border border-cyan-500/40 shadow-neon-cyan overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-gaming-darkest via-slate-900 to-gaming-darkest border-b border-cyan-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-400 text-cyan-300 flex items-center justify-center font-orbitron font-bold">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-orbitron font-bold text-base text-white">
                Kelola Link Database MySQL ({consoleData.shortName})
              </h3>
              <p className="text-xs text-slate-400 font-tech">
                Daftar embed iframe web game tersimpan di tabel <code>game_links</code>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Action Add Button */}
          {!isAdding && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-tech text-slate-300">
                Total Link Game Tersimpan: <strong>{links.length} Link</strong>
              </span>
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-black font-orbitron font-bold text-xs rounded-xl shadow-neon-cyan flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Tambah Link Game Baru</span>
              </button>
            </div>
          )}

          {/* Form Add / Edit */}
          {isAdding && (
            <form onSubmit={handleSubmit} className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/40 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="font-orbitron font-bold text-xs text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{editingId ? 'Edit Link Game MySQL' : 'Tambah Link Game Baru'}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Batal
                </button>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-500/50 text-red-300 text-xs font-tech">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-tech text-slate-300">Judul Game</label>
                <input
                  type="text"
                  placeholder="Contoh: Pokémon Emerald / Tekken 3"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-tech text-slate-300">Embed URL Target Iframe</label>
                <input
                  type="url"
                  placeholder="https://www.retrogames.cc/embed/..."
                  value={formData.embedUrl}
                  onChange={(e) => setFormData({ ...formData, embedUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-tech text-slate-300">Genre</label>
                  <input
                    type="text"
                    value={formData.genre}
                    onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-tech text-slate-300">Rating (1.0 - 5.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-orbitron font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>{editingId ? 'Simpan Perubahan' : 'Simpan ke MySQL'}</span>
                </button>
              </div>
            </form>
          )}

          {/* List of Game Links */}
          <div className="space-y-2.5">
            {links.map((link) => (
              <div
                key={link.id}
                className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-orbitron font-bold text-xs text-white truncate">
                      {link.title}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-tech bg-slate-800 text-slate-300 border border-slate-700">
                      {link.genre}
                    </span>
                    <span className="text-[11px] text-amber-400 font-tech">
                      ⭐ {link.rating}
                    </span>
                  </div>
                  <a
                    href={link.embedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-mono text-cyan-400 hover:underline truncate block mt-0.5"
                  >
                    {link.embedUrl}
                  </a>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(link)}
                    className="p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    title="Edit Link"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(link.id)}
                    className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                    title="Hapus Link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gaming-darkest border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-tech">
          <span>Tersimpan di database MySQL & disinkronkan otomatis.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageLinksModal;

