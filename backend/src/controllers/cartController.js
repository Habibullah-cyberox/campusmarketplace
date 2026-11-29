// Cart Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get user's cart
export const getCart = asyncHandler(async (req, res) => {
  let cart = await prisma.cart.findUnique({
    where: { userId: BigInt(req.currentUser.id) },
    include: {
      items: {
        include: {
          listing: {
            include: {
              images: { where: { isPrimary: true }, take: 1 },
              category: { select: { name: true, slug: true } },
              seller: { select: { fullName: true, universityId: true, profileImage: true } }
            }
          }
        }
      }
    }
  });

  if (!cart) {
    cart = await prisma.cart.create({
      where: { userId: BigInt(req.currentUser.id) },
      include: { items: { include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } } } }
    });
  }

  // Calculate totals
  let subtotal = 0;
  let itemCount = 0;

  for (const item of cart.items) {
    if (item.listing) {
      subtotal += Number(item.listing.price) * item.quantity;
      itemCount += item.quantity;
    }
  }

  const platformFee = Math.round(subtotal * 0.05);
  const shipping = subtotal > 0 ? 120 : 0;
  const total = subtotal + shipping + platformFee;

  res.json({
    success: true,
    data: {
      cart: {
        id: cart.id,
        items: cart.items,
        summary: {
          subtotal,
          shipping,
          platformFee,
          total,
          itemCount
        }
      }
    }
  });
});

// Add item to cart
export const addToCart = asyncHandler(async (req, res) => {
  const { listingId, quantity = 1 } = req.body;

  const listing = await prisma.listing.findUnique({
    where: { id: BigInt(listingId) }
  });

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.status !== 'PUBLISHED') {
    throw new AppError('Listing is not available', 400, 'LISTING_UNAVAILABLE');
  }

  if (listing.sellerId === BigInt(req.currentUser.id)) {
    throw new AppError('Cannot add your own listing to cart', 400, 'OWN_LISTING');
  }

  // Get or create cart
  let cart = await prisma.cart.findUnique({
    where: { userId: BigInt(req.currentUser.id) }
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId: BigInt(req.currentUser.id) }
    });
  }

  // Check if item already in cart
  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_listingId: { cartId: cart.id, listingId: BigInt(listingId) } }
  });

  let cartItem;
  if (existingItem) {
    cartItem = await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
      include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } }
    });
  } else {
    cartItem = await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        listingId: BigInt(listingId),
        quantity
      },
      include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } }
    });
  }

  res.json({
    success: true,
    message: existingItem ? 'Quantity updated' : 'Added to cart',
    data: { cartItem }
  });
});

// Update cart item quantity
export const updateCartItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  if (quantity < 1) {
    throw new AppError('Quantity must be at least 1', 400, 'INVALID_QUANTITY');
  }

  const cartItem = await prisma.cartItem.findUnique({
    where: { id: BigInt(id) },
    include: { listing: true }
  });

  if (!cartItem) {
    throw new AppError('Cart item not found', 404, 'CART_ITEM_NOT_FOUND');
  }

  if (cartItem.cartId !== (await prisma.cart.findUnique({ where: { userId: BigInt(req.currentUser.id) } }))?.id) {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  if (cartItem.listing && quantity > 99) {
    throw new AppError('Maximum quantity is 99', 400, 'MAX_QUANTITY');
  }

  const updated = await prisma.cartItem.update({
    where: { id: BigInt(id) },
    data: { quantity },
    include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } }
  });

  res.json({ success: true, message: 'Quantity updated', data: { cartItem: updated } });
});

// Remove item from cart
export const removeFromCart = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const cartItem = await prisma.cartItem.findUnique({
    where: { id: BigInt(id) }
  });

  if (!cartItem) {
    throw new AppError('Cart item not found', 404, 'CART_ITEM_NOT_FOUND');
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: BigInt(req.currentUser.id) }
  });

  if (cartItem.cartId !== cart?.id) {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  await prisma.cartItem.delete({ where: { id: BigInt(id) } });

  res.json({ success: true, message: 'Item removed from cart' });
});

// Clear cart
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await prisma.cart.findUnique({
    where: { userId: BigInt(req.currentUser.id) }
  });

  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }

  res.json({ success: true, message: 'Cart cleared' });
});