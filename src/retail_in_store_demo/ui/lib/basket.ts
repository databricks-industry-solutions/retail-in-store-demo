export interface BasketItem {
	productId: string
	name: string
	imageUrl: string | null
	price: number
	quantity: number
	type: 'product' | 'tip'
}

/** MIME type used for drag-and-drop basket payloads */
export const BASKET_DND_TYPE = 'application/x-basket-item'

/** Helper to create a drag-start handler for a basket item */
export function createDragData(item: Omit<BasketItem, 'quantity'>): string {
	return JSON.stringify(item)
}

/** Helper to parse a drag payload back into a basket item */
export function parseDragData(data: string): Omit<BasketItem, 'quantity'> | null {
	try {
		return JSON.parse(data) as Omit<BasketItem, 'quantity'>
	} catch {
		return null
	}
}
