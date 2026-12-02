export interface AccessoryRequirement {
    query: string;
    explanation: string;
}

export type ProductCompatibilityMap = Record<string, AccessoryRequirement>;
export type CompatibilityDatabase = Record<string, ProductCompatibilityMap>;

export const CompatibilityDB: CompatibilityDatabase = {
    "sony alpha a7 iii": {
        "memory card": {
            query: "SDXC UHS-II memory card",
            explanation: "The Sony Alpha A7 III supports fast SDXC UHS-II memory cards, which are ideal for 4K video recording."
        }
    },
    "hp deskjet 2710": {
        "ink": {
            query: "HP 305 ink cartridge",
            explanation: "The HP DeskJet 2710 requires HP 305 or HP 305XL ink cartridges."
        }
    },
    "iphone 17": {
        "charger": {
            query: "USB-C 20W Power Adapter",
            explanation: "The iPhone 17 features a USB-C port and supports fast charging with a 20W or higher USB-C power adapter."
        },
        "case": {
            query: "iPhone 17 case",
            explanation: "You need a case specifically molded for the iPhone 17 dimensions and camera layout."
        }
    },
    "galaxy s26": {
        "case": {
            query: "Galaxy S26 case",
            explanation: "You need a case specifically molded for the Galaxy S26."
        }
    }
};
