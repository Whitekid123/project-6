export const TEAM_MEMBERS = [
    { id: 'u1', name: 'Amara Osei', avatar: 'https://ui-avatars.com/api/?name=Amara+Osei&background=6366f1&color=fff&bold=true' },
    { id: 'u2', name: 'Ayobami Asake ', avatar: 'https://ui-avatars.com/api/?name=Raj+Patel&background=ec4899&color=fff&bold=true' },
    { id: 'u3', name: 'Ayanfe mioluwa', avatar: 'https://ui-avatars.com/api/?name=Liam+Chen&background=14b8a6&color=fff&bold=true' },
    { id: 'u4', name: 'Sofia Rivera', avatar: 'https://ui-avatars.com/api/?name=Sofia+Rivera&background=f59e0b&color=fff&bold=true' },
    { id: 'u5', name: 'Yuki Tanaka', avatar: 'https://ui-avatars.com/api/?name=Yuki+Tanaka&background=ef4444&color=fff&bold=true' },
    { id: 'u6', name: 'Kwame Mensah', avatar: 'https://ui-avatars.com/api/?name=Kwame+Mensah&background=8b5cf6&color=fff&bold=true' },
];

export const DEFAULT_PROJECTS = [
    {
        id: 'proj-1',
        name: 'CFD Analysis: V4 Engine',
        description: 'Computational Fluid Dynamics analysis for the V4 engine prototype, covering mesh generation, solver configuration, and result validation.',
        color: '#6366f1',
        createdAt: '2026-02-10T09:00:00Z',
        tasks: [
            {
                id: 'task-1',
                title: 'Mesh generation',
                description: '## Objective\nGenerate a structured hex-dominant mesh for the V4 engine intake manifold.\n\n- Target cell count: **2.5M**\n- Use ANSYS Meshing with inflation layers\n- Export as `.cas` format',
                status: 'todo',
                assignee: 'u1',
                tags: ['Simulation', 'High Priority'],
                subtasks: [
                    { id: 'st1', title: 'Define geometry bounds', completed: true },
                    { id: 'st2', title: 'Run initial mesh pass', completed: false }
                ],
                createdAt: '2026-02-10T09:30:00Z',
            },
            {
                id: 'task-2',
                title: 'Setup ANSYS',
                description: '## Solver Configuration\nConfigure the ANSYS Fluent solver for steady-state RANS simulation.\n\n- Turbulence model: **k-ω SST**\n- Inlet boundary: mass-flow-inlet\n- Outlet: pressure-outlet at atmospheric',
                status: 'inprogress',
                assignee: 'u3',
                tags: ['Configuration'],
                subtasks: [],
                createdAt: '2026-02-11T10:00:00Z',
            },
            {
                id: 'task-3',
                title: 'Run simulation',
                description: '## Execution Plan\nRun the CFD simulation on the HPC cluster.\n\n1. Submit job via SLURM\n2. Monitor residuals for convergence\n3. Post-process velocity and pressure contours',
                status: 'done',
                assignee: 'u2',
                tags: ['HPC', 'Compute'],
                subtasks: [],
                createdAt: '2026-02-12T08:00:00Z',
            },
        ],
    },
    {
        id: 'proj-2',
        name: 'Lecturer Pattern Detector App',
        description: 'AI-powered application to predict lecturer attendance patterns and schedule anomalies using historical data.',
        color: '#ec4899',
        createdAt: '2026-02-08T14:00:00Z',
        tasks: [
            {
                id: 'task-4',
                title: 'Train prediction model',
                description: '## ML Pipeline\nTrain a time-series classification model on historical attendance data.\n\n- Algorithm: **Random Forest** + **LSTM** ensemble\n- Features: day of week, time slot, course code\n- Target accuracy: > 85%',
                status: 'inprogress',
                assignee: 'u4',
                tags: ['ML', 'Data Science'],
                subtasks: [
                    { id: 't4-s1', title: 'Data Cleaning', completed: true },
                    { id: 't4-s2', title: 'Feature Engineering', completed: true },
                    { id: 't4-s3', title: 'Model Training', completed: false }
                ],
                createdAt: '2026-02-09T11:00:00Z',
            },
            {
                id: 'task-5',
                title: 'Build Streamlit UI',
                description: '## Frontend Dashboard\nCreate an interactive Streamlit dashboard.\n\n- Upload CSV of schedule data\n- Display prediction results in a calendar heatmap\n- Include confidence scores per prediction',
                status: 'todo',
                assignee: 'u5',
                tags: ['Frontend', 'Python'],
                subtasks: [],
                createdAt: '2026-02-10T09:00:00Z',
            },
        ],
    },
    {
        id: 'proj-3',
        name: 'Heart Vault',
        description: 'A secure digital vault application for storing sensitive personal health records with end-to-end encryption.',
        color: '#22c55e',
        createdAt: '2026-02-05T10:00:00Z',
        tasks: [
            {
                id: 'task-6',
                title: 'Finalize UI',
                description: '## UI Polish\nComplete the final round of UI improvements.\n\n- Fix responsive layout on mobile\n- Add loading states for all async operations\n- Implement dark mode support\n- Accessibility audit (WCAG 2.1 AA)',
                status: 'inprogress',
                assignee: 'u6',
                tags: ['UI', 'Critical'],
                subtasks: [
                    { id: 't6-1', title: 'Fix mobile responsiveness', completed: false }
                ],
                createdAt: '2026-02-06T14:00:00Z',
            },
            {
                id: 'task-7',
                title: 'Deploy to Vercel',
                description: '## Deployment Checklist\n1. Set up Vercel project and link GitHub repo\n2. Configure environment variables\n3. Run production build and verify\n4. Set up custom domain and SSL\n5. Enable Vercel Analytics',
                status: 'todo',
                assignee: 'u1',
                tags: ['DevOps'],
                subtasks: [],
                createdAt: '2026-02-07T09:00:00Z',
            },
        ],
    },
];

export const DEFAULT_USER = {
    name: 'Alex Johnson',
    email: 'alex.johnson@dashboard.dev',
    bio: 'Full-stack developer passionate about building great user experiences.',
    avatar: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=6366f1&color=fff&size=128&bold=true',
};
