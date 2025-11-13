import type { Store } from '../types/data';

// Lista de ciudades chilenas para el selector
export const CITIES = [
    'Arica',
    'Iquique',
    'Antofagasta',
    'La Serena',
    'Valparaíso',
    'Santiago',
    'Rancagua',
    'Talca',
    'Concepción',
    'Temuco',
    'Valdivia',
    'Puerto Montt',
    'Punta Arenas',
];

// Base de datos simulada de tiendas por ciudad
// La clave de cada objeto es el nombre de la ciudad
export const STORES_BY_CITY: { [key: string]: Store[] } = {
    'Santiago': [
        { id: 'stgo_01', name: 'Café del Centro', address: 'Paseo Ahumada 234', category: 'Cafetería', icon: 'coffee' },
        { id: 'stgo_02', name: 'Librería El Saber', address: 'Av. Providencia 123', category: 'Librería', icon: 'book-open-page-variant' },
        { id: 'stgo_03', name: 'Tienda Moda Total', address: 'Costanera Center, Local 312', category: 'Ropa', icon: 'hanger' },
        { id: 'stgo_04', name: 'Restaurant El Sabor', address: 'Barrio Lastarria 88', category: 'Restaurant', icon: 'silverware-fork-knife' },
    ],
    'Valparaíso': [
        { id: 'valpo_01', name: 'Emporio del Puerto', address: 'Calle Serrano 567', category: 'Emporio', icon: 'store' },
        { id: 'valpo_02', name: 'Restaurant VistaMar', address: 'Paseo Yugoslavo 12', category: 'Restaurant', icon: 'silverware-fork-knife' },
    ],
    'Puerto Montt': [
        { id: 'pm_01', name: 'Café Angelmó', address: 'Angelmó 2340', category: 'Cafetería', icon: 'coffee' },
        { id: 'pm_02', name: 'Patagonia Outdoor', address: 'Vara 456', category: 'Ropa', icon: 'hanger' },
        { id: 'pm_03', name: 'Mariscos del Sur', address: 'Mercado de Angelmó', category: 'Restaurant', icon: 'fish' },
    ],
    'Concepción': [
        { id: 'ccp_01', name: 'El Rincón del Libro', address: 'Barros Arana 810', category: 'Librería', icon: 'book-open-page-variant' },
        { id: 'ccp_02', name: 'Todo Deporte', address: 'Mall Plaza Trébol, Local 105', category: 'Deportes', icon: 'basketball' },
    ]
};