import React, { useEffect, useState } from 'react';
import { CategoryInfo, Product } from '../types/bakery';
import {
  fetchCategories,
  ensureDefaultCategoriesInFirestore,
  fetchAllProductsForAdmin,
  saveCategory,
  reorderCategories,
  archiveCategory,
} from '../firebase/dbService';
import { uploadDessertImage } from '../firebase/storageService';
import { isFirebaseConfigured } from '../firebase/config';
import {
  Tags,
  Plus,
  Edit,
  Trash2,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  Package
} from 'lucide-react';

export const CategoriesManager: React.FC = () => {
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<CategoryInfo> | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setErrorNotice(null);

      // Ensure the initial 5 categories exist in Firestore when admin opens this view
      if (isFirebaseConfigured()) {
        await ensureDefaultCategoriesInFirestore();
      }

      const [cats, prods] = await Promise.all([
        fetchCategories(true),
        fetchAllProductsForAdmin()
      ]);

      setCategories(cats);
      setProducts(prods);
    } catch (err: any) {
      console.error('Error loading categories:', err);
      setErrorNotice(err.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getActiveProductCount = (categoryId: string) => {
    return products.filter(
      p => !p.isArchived && p.category.trim().toLowerCase() === categoryId.trim().toLowerCase()
    ).length;
  };

  const handleOpenAddModal = () => {
    setModalError(null);
    setEditingCategory({
      name: '',
      tagline: 'Artisanal Small-Batch Selection',
      description: 'Thoughtfully made desserts baked to order in Chennai.',
      itemCountHint: 'Made to Order',
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop',
      imageAlt: '',
      isArchived: false,
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (cat: CategoryInfo) => {
    setModalError(null);
    setEditingCategory({ ...cat });
    setModalOpen(true);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingCategory) return;

    try {
      setUploadingImage(true);
      setModalError(null);
      const res = await uploadDessertImage(file);
      setEditingCategory(prev => prev ? ({
        ...prev,
        image: res.url,
        imageAlt: prev.name || file.name,
      }) : null);
    } catch (err: any) {
      setModalError(err.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name?.trim() || saving || uploadingImage) return;

    try {
      setSaving(true);
      setModalError(null);
      const saved = await saveCategory(editingCategory as Partial<CategoryInfo> & { name: string });
      setModalOpen(false);
      setEditingCategory(null);
      setSuccessNotice(`✓ Category "${saved.name}" saved.`);
      setTimeout(() => setSuccessNotice(null), 3500);
      await loadData();
    } catch (err: any) {
      setModalError(err.message || 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= categories.length) return;

    const updated = [...categories];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;

    setCategories(updated);

    try {
      setErrorNotice(null);
      await reorderCategories(updated);
      setSuccessNotice('✓ Category order updated.');
      setTimeout(() => setSuccessNotice(null), 2500);
    } catch (err: any) {
      setErrorNotice(err.message || 'Failed to reorder categories.');
      await loadData();
    }
  };

  const handleArchiveToggle = async (cat: CategoryInfo, archive: boolean) => {
    const activeCount = getActiveProductCount(cat.id);
    if (archive && activeCount > 0) {
      setErrorNotice(
        `Cannot archive "${cat.name}" because ${activeCount} active product(s) are still assigned to it. Please reassign or archive those products first.`
      );
      return;
    }

    const msg = archive
      ? `Archive category "${cat.name}"? It will be hidden from the public storefront.`
      : `Restore category "${cat.name}" to the public storefront?`;

    if (!confirm(msg)) return;

    try {
      setErrorNotice(null);
      await archiveCategory(cat.id, archive);
      setSuccessNotice(archive ? `✓ "${cat.name}" archived.` : `✓ "${cat.name}" restored.`);
      setTimeout(() => setSuccessNotice(null), 3000);
      await loadData();
    } catch (err: any) {
      setErrorNotice(err.message || 'Failed to update category status.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-brand-sage">
              <Tags className="w-3.5 h-3.5 text-brand-caramel" />
              <span>Artisan Collections</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-dark">
              Dessert Categories
            </h1>
            <p className="text-xs sm:text-sm text-brand-espresso/75 mt-0.5">
              Add, rename, reorder, or archive any number of categories. New categories appear immediately in Product Management and on the public website.
            </p>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-soft-sm transition-all shrink-0"
          >
            <Plus className="w-4 h-4 text-brand-biscuit" />
            <span>Add Category</span>
          </button>
        </div>

        {errorNotice && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-xs font-semibold text-red-800 rounded-xl flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorNotice}</span>
          </div>
        )}

        {successNotice && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 rounded-xl flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successNotice}</span>
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-12 text-center space-y-3 bg-brand-cream rounded-3xl border editorial-border">
          <div className="w-7 h-7 border-2 border-brand-biscuit border-t-brand-espresso rounded-full animate-spin mx-auto" />
          <p className="text-xs text-brand-sage uppercase tracking-wider">Loading categories...</p>
        </div>
      )}

      {/* Categories List */}
      {!loading && (
        <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b editorial-border">
            <h2 className="font-display text-xl font-bold text-brand-dark">
              All Categories ({categories.length})
            </h2>
            <span className="text-xs text-brand-sage">
              Use arrows to change display order
            </span>
          </div>

          <div className="space-y-3">
            {categories.map((cat, index) => {
              const activeCount = getActiveProductCount(cat.id);
              return (
                <div
                  key={cat.id}
                  className={`p-4 rounded-2xl border editorial-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                    cat.isArchived ? 'bg-gray-50 opacity-65' : 'bg-brand-ivory'
                  }`}
                >
                  <div className="flex items-center space-x-4 min-w-0 flex-1">
                    <span className="text-xs font-mono font-bold text-brand-sage w-5 text-center shrink-0">
                      {index + 1}
                    </span>

                    <img
                      src={cat.image}
                      alt={cat.imageAlt || cat.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border editorial-border"
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-brand-dark">
                          {cat.name}
                        </h3>
                        <span className="inline-flex items-center space-x-1 text-[11px] font-semibold bg-brand-cream text-brand-espresso/80 px-2.5 py-0.5 rounded-full border editorial-border">
                          <Package className="w-3 h-3 text-brand-caramel" />
                          <span>{activeCount} active {activeCount === 1 ? 'product' : 'products'}</span>
                        </span>
                        {cat.isArchived && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-red-800 text-white px-2 py-0.5 rounded-md">
                            Archived
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-caramel">
                        {cat.tagline}
                      </p>
                      <p className="text-xs text-brand-espresso/70 line-clamp-1">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-end space-x-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-brand-espresso/5 shrink-0">
                    <button
                      onClick={() => handleMove(index, 'up')}
                      disabled={index === 0}
                      className="p-2 rounded-lg bg-brand-cream border editorial-border disabled:opacity-30 hover:bg-white transition-colors"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMove(index, 'down')}
                      disabled={index === categories.length - 1}
                      className="p-2 rounded-lg bg-brand-cream border editorial-border disabled:opacity-30 hover:bg-white transition-colors"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleOpenEditModal(cat)}
                      className="p-2 rounded-lg bg-brand-cream border editorial-border text-brand-dark hover:bg-white transition-colors"
                      title="Edit category"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    {!cat.isArchived ? (
                      <button
                        onClick={() => handleArchiveToggle(cat, true)}
                        className="p-2 rounded-lg bg-brand-cream border editorial-border text-red-600 hover:bg-red-50 transition-colors"
                        title={activeCount > 0 ? 'Reassign active products before archiving' : 'Archive category'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleArchiveToggle(cat, false)}
                        className="p-2 rounded-lg bg-brand-cream border editorial-border text-emerald-700 hover:bg-emerald-50 transition-colors"
                        title="Restore category"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {modalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 bg-brand-dark/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brand-cream rounded-3xl max-w-xl w-full p-6 sm:p-8 border editorial-border shadow-soft-xl max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-3 border-b editorial-border">
              <h3 className="font-display text-xl font-bold text-brand-dark">
                {editingCategory.id ? 'Edit Category' : 'Add New Category'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-brand-dark">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs font-semibold text-red-800 rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  placeholder="e.g. Tarts & Pies"
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={editingCategory.tagline || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, tagline: e.target.value })}
                  placeholder="e.g. Crisp Pastry & Silky Fillings"
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  placeholder="Describe this collection..."
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                  Collection Hint Label
                </label>
                <input
                  type="text"
                  value={editingCategory.itemCountHint || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, itemCountHint: e.target.value })}
                  placeholder="e.g. Small-Batch Bakes"
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-semibold uppercase tracking-wider text-brand-dark">
                  Collection Image
                </label>
                <div className="flex items-center space-x-4">
                  {editingCategory.image && (
                    <img
                      src={editingCategory.image}
                      alt="Preview"
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border editorial-border"
                    />
                  )}
                  <label className="cursor-pointer inline-flex items-center space-x-2 bg-brand-ivory hover:bg-white text-brand-dark px-4 py-2 rounded-xl border editorial-border text-xs font-semibold">
                    <Upload className="w-4 h-4 text-brand-caramel" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                      disabled={uploadingImage || saving}
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t editorial-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold bg-brand-ivory border editorial-border text-brand-dark disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand-espresso text-brand-cream hover:bg-brand-dark disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
