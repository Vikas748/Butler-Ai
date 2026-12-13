const INITIAL_ROOMS = [
    {
        roomNumber: '101',
        floor: 1,
        type: 'Standard Queen',
        status: 'occupied',
        guestName: 'Aarav Sharma',
        assignedCleaner: 'Meera',
        arrivingToday: false,
        notes: 'Late checkout requested if available'
    },
    {
        roomNumber: '102',
        floor: 1,
        type: 'Standard Queen',
        status: 'dirty',
        guestName: null,
        assignedCleaner: 'Rohan',
        arrivingToday: true,
        notes: null
    },
    {
        roomNumber: '103',
        floor: 1,
        type: 'Deluxe King',
        status: 'ready',
        guestName: null,
        assignedCleaner: 'Manoj',
        arrivingToday: true,
        notes: 'VIP arrival at 2 PM'
    },
    {
        roomNumber: '104',
        floor: 1,
        type: 'Standard Twin',
        status: 'occupied',
        guestName: 'Priya Nair',
        assignedCleaner: null,
        arrivingToday: false,
        notes: null
    },
    {
        roomNumber: '105',
        floor: 1,
        type: 'Deluxe King',
        status: 'dirty',
        guestName: null,
        assignedCleaner: null,
        arrivingToday: false,
        notes: null
    },
    {
        roomNumber: '201',
        floor: 2,
        type: 'Suite',
        status: 'occupied',
        guestName: 'Daniel Weber',
        assignedCleaner: 'Meera',
        arrivingToday: false,
        notes: 'Allergic to feather pillows'
    },
    {
        roomNumber: '202',
        floor: 2,
        type: 'Deluxe King',
        status: 'ready',
        guestName: null,
        assignedCleaner: 'Rohan',
        arrivingToday: false,
        notes: null
    },
    {
        roomNumber: '203',
        floor: 2,
        type: 'Standard Queen',
        status: 'dirty',
        guestName: null,
        assignedCleaner: 'Manoj',
        arrivingToday: true,
        notes: 'Needs fresh towels before 1 PM'
    },
    {
        roomNumber: '204',
        floor: 2,
        type: 'Standard Twin',
        status: 'ready',
        guestName: null,
        assignedCleaner: null,
        arrivingToday: true,
        notes: null
    },
    {
        roomNumber: '205',
        floor: 2,
        type: 'Suite',
        status: 'occupied',
        guestName: 'Elena Rossi',
        assignedCleaner: 'Manoj',
        arrivingToday: false,
        notes: null
    }
];

const INITIAL_TASKS = [
    {
        roomNumber: '102',
        title: 'Turnover cleaning after checkout',
        taskType: 'cleaning',
        status: 'pending',
        assignedTo: 'Rohan',
        notes: 'Guest arriving today'
    },
    {
        roomNumber: '105',
        title: 'Turnover cleaning after checkout',
        taskType: 'cleaning',
        status: 'pending',
        assignedTo: null,
        notes: null
    },
    {
        roomNumber: '203',
        title: 'Turnover cleaning after checkout',
        taskType: 'cleaning',
        status: 'pending',
        assignedTo: 'Manoj',
        notes: 'Priority turnover'
    },
    {
        roomNumber: '101',
        title: 'Deliver extra water bottles',
        taskType: 'guest_request',
        status: 'pending',
        assignedTo: 'Meera',
        notes: 'Requested at front desk'
    }
];

module.exports = { INITIAL_ROOMS, INITIAL_TASKS };
