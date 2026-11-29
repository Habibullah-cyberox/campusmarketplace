// Category Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get all categories
export const getCategories = asyncHandler(async (req, res) => {
  const { parentId, active } = req.query;

  const where = {};
  if (parentId) where.parentId = parseInt(parentId);
  if (active === 'true') where.isActive = true;

  const categories = await prisma.category.findMany({
    where,
    orderBy: { sortOrder: 'asc' },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        include: { _count: { select: { listings: true } } }
      },
      _count: { select: { listings: { where: { status: 'PUBLISHED' } } } }
    }
  });

  res.json({ success: true, data: { categories } });
});

// Get single category
export const getCategoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const category = await prisma.category.findUnique({
    where: { id: parseInt(id) },
    include: {
      children: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
      parent: true,
      _count: { select: { listings: { where: { status: 'PUBLISHED' } } } }
    }
  });

  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  res.json({ success: true, data: { category } });
});

// Create category (Admin only)
export const createCategory = asyncHandler(async (req, res) => {
  const { name, slug, icon, description, image, parentId, sortOrder } = req.body;

  const category = await prisma.category.create({
    data: {
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
      icon,
      description,
      image,
      parentId: parentId ? parseInt(parentId) : null,
      sortOrder: sortOrder || 0
    }
  });

  res.status(201).json({ success: true, message: 'Category created', data: { category } });
});

// Update category (Admin only)
export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, slug, icon, description, image, parentId, sortOrder, isActive } = req.body;

  const category = await prisma.category.update({
    where: { id: parseInt(id) },
    data: { name, slug, icon, description, image, parentId: parentId ? parseInt(parentId) : null, sortOrder, isActive }
  });

  res.json({ success: true, message: 'Category updated', data: { category } });
});

// Delete category (Admin only)
export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const childrenCount = await prisma.category.count({ where: { parentId: parseInt(id) } });
  const listingsCount = await prisma.listing.count({ where: { categoryId: parseInt(id) } });

  if (childrenCount > 0) {
    throw new AppError('Cannot delete category with subcategories', 400, 'HAS_CHILDREN');
  }

  if (listingsCount > 0) {
    throw new AppError('Cannot delete category with listings', 400, 'HAS_LISTINGS');
  }

  await prisma.category.delete({ where: { id: parseInt(id) } });

  res.json({ success: true, message: 'Category deleted' });
});

// Get category tree (for navigation)
export const getCategoryTree = asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({
    where: { parentId: null, isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        include: { _count: { select: { listings: { where: { status: 'PUBLISHED' } } } } }
      },
      _count: { select: { listings: { where: { status: 'PUBLISHED' } } } }
    }
  });

  res.json({ success: true, data: { categories } });
});