import React, { useEffect, useState } from 'react';
import { Product, ProductCategory, CategoryInfo } from '../types/bakery';
import {
  fetchAllProductsForAdmin,
  saveProduct,
  archiveProduct,
  fetchCategories,
  ensureDefaultCategoriesInFirestore
} from '../firebase/dbService';
import { uploadDessertImage } from '../firebase/storageService';
import { isFirebaseConfigured } from '../firebase/config';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  RotateCcw,
  Upload,
  X,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

export const ProductsManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setErrorNotice(null);
      if (isFirebaseConfigured()) {
        await ensureDefaultCategoriesInFirestore();
      }
      const [data, cats] = await Promise.all([
        fetchAllProductsForAdmin(),
        fetchCategories(false)
      ]);
      setProducts(data);
      setCategories(cats);
    } catch (err: any) {
      console.error('Error loading products:', err);
      setErrorNotice(err.message || 'Failed to load products from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleOpenAddModal = () => {
    setModalError(null);
    const defaultCat = categories[0];
    setEditingProduct({
      category: defaultCat?.id || 'cakes',
      categoryLabel: defaultCat?.name || 'Cakes',
      name: '',
      shortDescription: '',
      detailedDescription: '',
      priceInInr: undefined,
      variantSize: '',
      isPublicCatalogue: true,
      isArchived: false,
      leadTimeHours: 24,
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop',
      imageAlt: '',
      tags: [],
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setModalError(null);
    setEditingProduct({ ...p });
    setModalOpen(true);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;

    try {
      setUploadingImage(true);
      setModalError(null);
      const res = await uploadDessertImage(file);
      setEditingProduct(prev => prev ? ({
        ...prev,
        image: res.url,
        imageAlt: prev.name || file.name
      }) : null);
    } catch (err: any) {
      setModalError(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name?.trim() || saving || uploadingImage) return;

    try {
      setSaving(true);
      setModalError(null);
      const saved = await saveProduct(editingProduct as Product & { name: string; category: ProductCategory });
      setModalOpen(false);
      setEditingProduct(null);
      setSuccessNotice(`✓ "${saved.name}" saved to catalogue.`);
      setTimeout(() => setSuccessNotice(null), 3500);
      await loadProducts();
    } catch (err: any) {
      console.error('Save product failed:', err);
      setModalError(err.message || 'Failed to save product. Please check permissions and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id: string, archive = true) => {
    const message = archive
      ? 'Archive this product? It will be hidden from the active catalogue.'
      : 'Restore this product to the active catalogue?';
    if (confirm(message)) {
      try {
        setErrorNotice(null);
        await archiveProduct(id, archive);
        await loadProducts();
      } catch (err: any) {
        setErrorNotice(err.message || 'Failed to update product archive status.');
      }
    }
  };

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'all' || p.category === categoryFilter;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Header & Search Bar */}
      <div className="bg-brand-cream rounded-3xl p-6 sm:p-8 border editorial-border shadow-soft-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-brand-sage">
              <Package className="w-3.5 h-3.5 text-brand-caramel" />
              <span>Permanent Catalogue</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-dark">
              Products Catalogue
            </h1>
            <p className="text-xs sm:text-sm text-brand-espresso/75 mt-0.5">
              Create and manage reusable bakes. Any recipe saved here can be selected for daily menus.
            </p>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center space-x-2 bg-brand-espresso text-brand-cream hover:bg-brand-dark px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-soft-sm transition-all"
          >
            <Plus className="w-4 h-4 text-brand-biscuit" />
            <span>Add New Product</span>
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-brand-espresso/40 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-brand-ivory border editorial-border rounded-xl pl-9 pr-3 py-2 text-xs text-brand-dark focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                categoryFilter === 'all' ? 'bg-brand-espresso text-brand-cream' : 'bg-brand-ivory border editorial-border'
              }`}
            >
              All
            </button>
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setCategoryFilter(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize ${
                  categoryFilter === c.id ? 'bg-brand-espresso text-brand-cream' : 'bg-brand-ivory border editorial-border'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Status / Error Notices */}
        {errorNotice && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-xs font-semibold text-red-800 rounded-xl flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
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

      {/* Loading State */}
      {loading && (
        <div className="py-12 text-center space-y-3 bg-brand-cream rounded-3xl border editorial-border">
          <div className="w-7 h-7 border-2 border-brand-biscuit border-t-brand-espresso rounded-full animate-spin mx-auto" />
          <p className="text-xs text-brand-sage uppercase tracking-wider">Loading catalogue...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredProducts.length === 0 && (
        <div className="py-12 px-6 text-center bg-brand-cream rounded-3xl border editorial-border space-y-3">
          <p className="text-sm font-medium text-brand-dark">No products found in this view.</p>
          <p className="text-xs text-brand-sage">Add your first product to build your permanent bakery catalogue.</p>
        </div>
      )}

      {/* Products Grid */}
      {!loading && filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className={`bg-brand-cream rounded-3xl p-5 border editorial-border shadow-soft-sm flex flex-col justify-between space-y-4 ${
                product.isArchived ? 'opacity-60 bg-gray-50' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-brand-biscuit/20">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-brand-cream/90 text-brand-dark px-2.5 py-0.5 rounded-md">
                      {product.categoryLabel}
                    </span>
                  </div>
                  {product.isArchived && (
                    <div className="absolute top-2 right-2 bg-red-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                      Archived
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-brand-dark">
                      {product.name}
                    </h3>
                    {product.priceInInr !== undefined && product.priceInInr > 0 && (
                      <span className="text-sm font-bold text-brand-caramel shrink-0">
                        ₹{product.priceInInr}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-brand-espresso/70 mt-1 line-clamp-2">
                    {product.shortDescription}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t editorial-border flex items-center justify-between text-xs">
                <span className="text-[11px] text-brand-sage flex items-center space-x-1">
                  {product.isPublicCatalogue ? (
                    <>
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      <span>In Catalogue</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-gray-500" />
                      <span>Daily Menu Only</span>
                    </>
                  )}
                </span>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenEditModal(product)}
                    className="p-1.5 rounded-lg text-brand-dark hover:bg-brand-biscuit/20"
                    title="Edit product"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  {!product.isArchived ? (
                    <button
                      onClick={() => handleArchive(product.id, true)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                      title="Archive product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleArchive(product.id, false)}
                      className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                      title="Restore product"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit / Add Product Modal */}
      {modalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-brand-dark/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brand-cream rounded-3xl max-w-2xl w-full p-6 sm:p-8 border editorial-border shadow-soft-xl max-h-[90vh] overflow-y-auto space-y-6">
            
            <div className="flex items-center justify-between pb-3 border-b editorial-border">
              <h3 className="font-display text-xl font-bold text-brand-dark">
                {editingProduct.id ? 'Edit Product' : 'Add New Product to Catalogue'}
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

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              
              {/* Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    placeholder="e.g. Dark Cocoa & Espresso Velvet Cake"
                    className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                    Category *
                  </label>
                  <select
                    value={editingProduct.category || categories[0]?.id || 'cakes'}
                    onChange={(e) => {
                      const catId = e.target.value as ProductCategory;
                      const catName = categories.find(c => c.id === catId)?.name || catId;
                      setEditingProduct({
                        ...editingProduct,
                        category: catId,
                        categoryLabel: catName
                      });
                    }}
                    className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark font-medium capitalize"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                    {editingProduct.category && !categories.some(c => c.id === editingProduct.category) && (
                      <option value={editingProduct.category}>
                        {editingProduct.categoryLabel || editingProduct.category}
                      </option>
                    )}
                  </select>
                </div>
              </div>

              {/* Price & Variant */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                    Configured Price in INR (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.priceInInr ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditingProduct({
                        ...editingProduct,
                        priceInInr: val === '' ? undefined : Number(val)
                      });
                    }}
                    placeholder="e.g. 450"
                    className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark font-bold text-brand-caramel"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                    Size / Variant
                  </label>
                  <input
                    type="text"
                    value={editingProduct.variantSize || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, variantSize: e.target.value })}
                    placeholder="e.g. Box of 6 / 1 kg"
                    className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
                  />
                </div>
              </div>

              {/* Short & Detailed Description */}
              <div>
                <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                  Short Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={editingProduct.shortDescription || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, shortDescription: e.target.value })}
                  placeholder="One evocative sentence for the card..."
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-brand-dark mb-1">
                  Full Detailed Description (for modal view)
                </label>
                <textarea
                  rows={3}
                  value={editingProduct.detailedDescription || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, detailedDescription: e.target.value })}
                  placeholder="Extended story and texture details..."
                  className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark"
                />
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <label className="block font-semibold uppercase tracking-wider text-brand-dark">
                  Product Photo (Firebase Storage)
                </label>
                <div className="flex items-center space-x-4">
                  {editingProduct.image && (
                    <img
                      src={editingProduct.image}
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

              {/* Visibility Checkbox */}
              <div className="pt-2 flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="catalogue-toggle"
                  checked={editingProduct.isPublicCatalogue !== false}
                  onChange={(e) => setEditingProduct({ ...editingProduct, isPublicCatalogue: e.target.checked })}
                  className="rounded text-brand-espresso"
                />
                <label htmlFor="catalogue-toggle" className="font-medium text-brand-dark">
                  Show in public permanent catalogue (even when not in today's menu)
                </label>
              </div>

              {/* Save & Cancel */}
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
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
