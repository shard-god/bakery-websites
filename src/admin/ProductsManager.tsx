import React, { useEffect, useState } from 'react';
import { Product, ProductCategory } from '../types/bakery';
import { fetchAllProductsForAdmin, saveProduct, archiveProduct } from '../firebase/dbService';
import { uploadDessertImage } from '../firebase/storageService';
import { categoriesData } from '../data/bakeryData';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Upload,
  X,
  Eye,
  EyeOff
} from 'lucide-react';

export const ProductsManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await fetchAllProductsForAdmin();
      setProducts(data);
    } catch (err) {
      console.error('Error loading products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleOpenAddModal = () => {
    setEditingProduct({
      category: 'cakes',
      categoryLabel: 'Cake',
      name: '',
      shortDescription: '',
      detailedDescription: '',
      priceInInr: 450,
      variantSize: '1 kg',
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
    setEditingProduct({ ...p });
    setModalOpen(true);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;

    try {
      setUploadingImage(true);
      const res = await uploadDessertImage(file);
      setEditingProduct({
        ...editingProduct,
        image: res.url,
        imageAlt: editingProduct.name || file.name
      });
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name) return;

    try {
      await saveProduct(editingProduct as any);
      setModalOpen(false);
      setEditingProduct(null);
      await loadProducts();
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    }
  };

  const handleArchive = async (id: string) => {
    if (confirm('Archive this product? It will be hidden from the active catalogue.')) {
      await archiveProduct(id);
      await loadProducts();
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
            {categoriesData.map(c => (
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
      </div>

      {/* Products Grid */}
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
                  {product.priceInInr && (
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
                {!product.isArchived && (
                  <button
                    onClick={() => handleArchive(product.id)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                    title="Archive product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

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
                    value={editingProduct.category || 'cakes'}
                    onChange={(e) => setEditingProduct({
                      ...editingProduct,
                      category: e.target.value as ProductCategory,
                      categoryLabel: e.target.value.toUpperCase()
                    })}
                    className="w-full bg-brand-ivory border editorial-border rounded-xl px-3 py-2 text-brand-dark font-medium capitalize"
                  >
                    {categoriesData.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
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
                    value={editingProduct.priceInInr || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, priceInInr: Number(e.target.value) })}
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
                    />
                  </label>
                </div>
              </div>

              {/* Visibility Checkbox */}
              <div className="pt-2 flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="catalogue-toggle"
                  checked={editingProduct.isPublicCatalogue}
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
                  className="px-5 py-2.5 rounded-full text-xs font-semibold bg-brand-ivory border editorial-border text-brand-dark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand-espresso text-brand-cream hover:bg-brand-dark"
                >
                  Save Product
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
