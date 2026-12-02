export interface AccessoryRequirement {
    query: string;
    explanation: string;
}

export type ProductCompatibilityMap = Record<string, AccessoryRequirement>;
export type CompatibilityDatabase = Record<string, ProductCompatibilityMap>;

// Keys are lower-case device names; partial matches are allowed (see CompatibilityService).
export const CompatibilityDB: CompatibilityDatabase = {
    "hp deskjet 2720": {
        "ink": {
            query: "HP 305 ink cartridge",
            explanation: "The HP DeskJet 2720 uses HP 305 cartridges: a black and a tri-colour. HP 305XL versions print about twice as many pages."
        }
    },
    "hp deskjet 2710": {
        "ink": {
            query: "HP 305 ink cartridge",
            explanation: "The HP DeskJet 2710 uses HP 305 or HP 305XL ink cartridges."
        }
    },
    "canon pixma ts5350": {
        "ink": {
            query: "Canon PG-560 ink cartridge",
            explanation: "The Canon PIXMA TS5350 uses PG-560 black and CL-561 colour cartridges."
        }
    },
    "playstation 5": {
        "controller": {
            query: "DualSense wireless controller",
            explanation: "The PS5 uses DualSense controllers, which add haptic feedback and adaptive triggers."
        }
    },
    "ps5": {
        "controller": {
            query: "DualSense wireless controller",
            explanation: "The PS5 uses DualSense controllers, which add haptic feedback and adaptive triggers."
        }
    },
    "sony alpha a7 iii": {
        "memory card": {
            query: "SDXC UHS-II memory card",
            explanation: "The Sony Alpha A7 III supports fast SDXC UHS-II memory cards, which are ideal for 4K video recording."
        }
    },
    "iphone 16": {
        "charger": {
            query: "USB-C 20W power adapter",
            explanation: "The iPhone 16 charges over USB-C and supports fast charging with a 20W or higher USB-C power adapter."
        },
        "case": {
            query: "iPhone 16 case",
            explanation: "Cases need to match the iPhone 16's exact dimensions and camera layout."
        }
    }
};
