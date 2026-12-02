import { CompatibilityDB, AccessoryRequirement } from '../../config/compatibility';

export class CompatibilityService {
    /**
     * Determines the precise search query and explanation for a given accessory type and base product.
     * @param baseProduct The original product (e.g., "Sony Alpha A7 III")
     * @param accessoryType The type of accessory needed (e.g., "memory card")
     * @returns The resolved query and explanation, or a safe fallback.
     */
    public resolveAccessory(baseProduct: string, accessoryType: string): AccessoryRequirement {
        const normalizedProduct = baseProduct.toLowerCase().trim();
        const normalizedType = accessoryType.toLowerCase().trim();

        const productMatches = Object.keys(CompatibilityDB).filter(key => 
            normalizedProduct.includes(key) || key.includes(normalizedProduct)
        );

        if (productMatches.length > 0) {
            const bestMatch = productMatches[0];
            const accessories = CompatibilityDB[bestMatch];
            
            const accessoryMatch = Object.keys(accessories).find(key => 
                normalizedType.includes(key) || key.includes(normalizedType)
            );

            if (accessoryMatch) {
                return accessories[accessoryMatch];
            }
        }

        // Fallback: If no exact compatibility mapping is found,
        // search for the accessory type for the base product, 
        // avoiding just searching for the base product alone.
        return {
            query: `${accessoryType} for ${baseProduct}`,
            explanation: `I'll look for a ${accessoryType} compatible with your ${baseProduct}.`
        };
    }
}
