export const STORAGE_KEY = 'imgmojo:mindcloud:v1'
export const DEFAULT_THEME = 'mint'

export const DIAGRAM_TYPES = [
  { id: 'mindmap', label: 'Mind Map', shortLabel: 'Mind Map', description: 'Balanced radial branches for brainstorming' },
  { id: 'hierarchy', label: 'Hierarchy', shortLabel: 'Hierarchy', description: 'Top-down taxonomy & split educational cards' },
  { id: 'flowchart', label: 'Flowchart', shortLabel: 'Flowchart', description: 'Process boxes, decisions & labeled arrows' },
  { id: 'comparison', label: 'Comparison', shortLabel: 'Table', description: 'Structured multi-column comparison matrix' },
  { id: 'process', label: 'Process', shortLabel: 'Process', description: 'Step-by-step horizontal stages & timeline' },
  { id: 'concept', label: 'Concept Map', shortLabel: 'Concept', description: 'Linked ideas with relationship verbs & cross-links' },
  { id: 'cycle', label: 'Cycle', shortLabel: 'Cycle', description: 'Circular repeating stages for science & workflows' },
]

export const NODE_SHAPES = [
  { id: 'auto', label: 'Auto' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'box', label: 'Box' },
  { id: 'card', label: 'Split Card' },
  { id: 'diamond', label: 'Decision' },
  { id: 'pill', label: 'Start / End' },
  { id: 'parallelogram', label: 'Input / Out' },
  { id: 'circle', label: 'Oval' },
]

export const NODE_COLORS = [
  { id: '', name: 'Auto', fill: null, header: null, text: null },
  { id: 'sky', name: 'Sky', fill: '#cdeeff', header: '#cdeeff', text: '#0b1f7a' },
  { id: 'royal', name: 'Blue', fill: '#3c78d8', header: '#3c78d8', text: '#ffffff' },
  { id: 'yellow', name: 'Yellow', fill: '#fff8b8', header: '#fff8b8', text: '#0b1f7a' },
  { id: 'pink', name: 'Pink', fill: '#f6d4f8', header: '#f6d4f8', text: '#1b1d7a' },
  { id: 'lime', name: 'Light Green', fill: '#ddf8d0', header: '#ddf8d0', text: '#0b1f7a' },
  { id: 'emerald', name: 'Green', fill: '#0a9f62', header: '#0a9f62', text: '#ffffff' },
  { id: 'amber', name: 'Orange', fill: '#e8590c', header: '#ffe8cc', text: '#7c2d12' },
  { id: 'purple', name: 'Purple', fill: '#7c4dff', header: '#ede7ff', text: '#2e1065' },
  { id: 'crimson', name: 'Red', fill: '#c92a2a', header: '#ffe3e3', text: '#7f1d1d' },
  { id: 'slate', name: 'Slate', fill: '#334155', header: '#e2e8f0', text: '#0f172a' },
]

export const FONT_FAMILIES = [
  { id: 'sans', label: 'Inter (Clean Sans)', stack: 'Inter, "Segoe UI", system-ui, sans-serif', exportStack: 'Inter, Segoe UI, system-ui, sans-serif' },
  { id: 'serif', label: 'Georgia (Academic Serif)', stack: 'Georgia, "Times New Roman", serif', exportStack: 'Georgia, Times New Roman, serif' },
  { id: 'modern', label: 'Trebuchet (Modern)', stack: '"Trebuchet MS", "Segoe UI", sans-serif', exportStack: 'Trebuchet MS, Segoe UI, sans-serif' },
  { id: 'wide', label: 'Verdana (Clear)', stack: 'Verdana, Geneva, sans-serif', exportStack: 'Verdana, Geneva, sans-serif' },
  { id: 'mono', label: 'Consolas (Code / Mono)', stack: 'Consolas, "Courier New", monospace', exportStack: 'Consolas, Courier New, monospace' },
  { id: 'hand', label: 'Comic (Classroom)', stack: '"Comic Sans MS", "Chalkboard SE", cursive', exportStack: 'Comic Sans MS, cursive' },
]

export const TEXT_COLOR_SWATCHES = [
  { id: '', name: 'Auto' },
  { id: '#111827', name: 'Black' },
  { id: '#0b1f7a', name: 'Navy' },
  { id: '#ffffff', name: 'White' },
  { id: '#c81e1e', name: 'Red' },
  { id: '#0a7d4e', name: 'Green' },
  { id: '#1d4ed8', name: 'Blue' },
  { id: '#6d28d9', name: 'Purple' },
  { id: '#b45309', name: 'Amber' },
]

export const ARROW_DIRECTIONS = [
  { id: 'end', label: '→ One-way' },
  { id: 'both', label: '↔ Two-way' },
  { id: 'none', label: '— Line' },
]

export const ARROW_STYLES = [
  { id: 'solid', label: 'Solid' },
  { id: 'dashed', label: 'Dashed' },
  { id: 'dotted', label: 'Dotted' },
]

export const ARROW_ROUTES = [
  { id: 'auto', label: 'Auto' },
  { id: 'curved', label: 'Curved' },
  { id: 'straight', label: 'Straight' },
  { id: 'ortho', label: 'Elbow' },
]

export const THEMES = [
  {
    id: 'textbook',
    name: 'Textbook',
    canvas: '#ffffff',
    dots: '#dce3ec',
    root: '#cdeeff',
    rootText: '#0b1f7a',
    border: '#111827',
    edge: '#111827',
    subtitleText: '#c81e1e',
    tableHeader: '#0b6bcb',
    tableStripe: '#f7fafd',
    tableBorder: '#d8e2ec',
    cardMode: 'textbook',
    palette: ['#fff8b8', '#f6d4f8', '#ddf8d0', '#cdeeff', '#ffe5cc', '#e5dbff'],
    branchText: ['#0b1f7a', '#0b1f7a', '#0b1f7a', '#0b1f7a', '#0b1f7a', '#0b1f7a'],
  },
  {
    id: 'classic-blue',
    name: 'Classic Blue',
    canvas: '#ffffff',
    dots: '#d9e4f2',
    root: '#3c78d8',
    rootText: '#ffffff',
    border: '#2559ad',
    edge: '#1e293b',
    subtitleText: '#334155',
    tableHeader: '#0077d4',
    tableStripe: '#f6f9fc',
    tableBorder: '#e2e8f0',
    palette: ['#3c78d8', '#1d6fd6', '#2b6cb0', '#0077d4', '#3182ce', '#2c5282'],
  },
  {
    id: 'mint',
    name: 'Mint',
    canvas: '#f4faf6',
    dots: '#dbe8df',
    root: '#17382a',
    rootText: '#ffffff',
    border: '#0a9f62',
    edge: '#1a5c41',
    subtitleText: '#385247',
    tableHeader: '#0a9f62',
    tableStripe: '#eef8f2',
    tableBorder: '#d5e7dc',
    palette: ['#0a9f62', '#11806b', '#3a9b58', '#0f7a52', '#5aa87f', '#2f7057'],
  },
  {
    id: 'violet',
    name: 'Violet',
    canvas: '#f8f6fd',
    dots: '#e3dcf2',
    root: '#2d2346',
    rootText: '#ffffff',
    border: '#7c4dff',
    edge: '#4b3b8c',
    subtitleText: '#493c69',
    tableHeader: '#6d4aff',
    tableStripe: '#f3effd',
    tableBorder: '#dfd7f2',
    palette: ['#7c4dff', '#9a5cf5', '#6d5bd0', '#8e44ad', '#5b5bd6', '#b06ab3'],
  },
  {
    id: 'sunset',
    name: 'Sunset',
    canvas: '#fdf8f4',
    dots: '#f0e0d4',
    root: '#3d271d',
    rootText: '#ffffff',
    border: '#e8590c',
    edge: '#7c3415',
    subtitleText: '#5e3c2c',
    tableHeader: '#d9480f',
    tableStripe: '#fcf3ec',
    tableBorder: '#eed9c8',
    palette: ['#e8590c', '#d9480f', '#e67700', '#c92a2a', '#e8590c', '#a61e4d'],
  },
  {
    id: 'ocean',
    name: 'Ocean',
    canvas: '#f3f9fc',
    dots: '#d7e7f0',
    root: '#143445',
    rootText: '#ffffff',
    border: '#0b7285',
    edge: '#164e63',
    subtitleText: '#2c4c5b',
    tableHeader: '#0b7285',
    tableStripe: '#ebf5fa',
    tableBorder: '#cfe2ec',
    palette: ['#0b7285', '#1971c2', '#0c8599', '#1864ab', '#22b8cf', '#3b5bdb'],
  },
  {
    id: 'rose',
    name: 'Rose',
    canvas: '#fdf6f8',
    dots: '#f0dde3',
    root: '#3d1f2a',
    rootText: '#ffffff',
    border: '#c2255c',
    edge: '#7a1c3f',
    subtitleText: '#5b3341',
    tableHeader: '#c2255c',
    tableStripe: '#fbf0f4',
    tableBorder: '#ecd5de',
    palette: ['#c2255c', '#a61e4d', '#d6336c', '#c92a5e', '#e64980', '#9c36b5'],
  },
  {
    id: 'graphite',
    name: 'Graphite',
    canvas: '#f7f8f9',
    dots: '#e2e5e8',
    root: '#20252b',
    rootText: '#ffffff',
    border: '#343a40',
    edge: '#343a40',
    subtitleText: '#495057',
    tableHeader: '#2b3036',
    tableStripe: '#f1f3f5',
    tableBorder: '#d8dde2',
    palette: ['#343a40', '#495057', '#5c636a', '#212529', '#6c757d', '#3b4046'],
  },
]

export const DEFAULT_COMPARISON_TABLE = {
  caption: 'AI vs ML vs DL',
  headers: ['Attribute', 'AI', 'ML', 'DL'],
  rows: [
    [
      'Definition',
      'Simulates human intelligence to make decisions and execute tasks',
      'Subfield of AI using data patterns to make decisions',
      'Subset of ML utilizing neural networks for solving complex problems',
    ],
    [
      'Data Source',
      'Structured, semi-structured, unstructured',
      'Primarily structured data',
      'Massive labeled datasets required',
    ],
    [
      'Applications',
      'Chatbots, recommendation systems',
      'Predictive analytics, classification',
      'Image recognition, language processing',
    ],
    [
      'Complexity of tasks',
      'Handles high-level tasks across sectors',
      'Handles moderate-level tasks like categorization, regression, etc.',
      'Handles high-level tasks such as NLP, image recognition, etc.',
    ],
    [
      'Human Intervention',
      'Required for rule-based systems and programming',
      'Less human involvement as it mostly automates learning from data',
      'Minimal with training',
    ],
  ],
}

export const TEMPLATES = [
  {
    id: 'ml-hierarchy',
    title: 'Types of Machine Learning',
    category: 'hierarchy',
    layoutType: 'hierarchy',
    themeId: 'textbook',
    background: 'plain',
    summary: 'Taxonomy tree with split cards',
    nodes: [
      { id: 'root', parentId: null, text: 'Types of Machine Learning (ML)', shape: 'box', color: 'sky' },
      { id: 'sup', parentId: 'root', text: 'Supervised Learning', subtitle: 'Learns from labelled data.', shape: 'card', color: 'yellow' },
      { id: 'reg', parentId: 'sup', text: 'Regression', subtitle: 'Predicts numerical values.', shape: 'card', color: 'pink' },
      { id: 'cls', parentId: 'sup', text: 'Classification', subtitle: 'Predicts categories.', shape: 'card', color: 'pink' },
      { id: 'unsup', parentId: 'root', text: 'Unsupervised Learning', subtitle: 'Finds patterns in unlabelled data.', shape: 'card', color: 'yellow' },
      { id: 'clust', parentId: 'unsup', text: 'Clustering', subtitle: 'Groups similar data.', shape: 'card', color: 'lime', cardFill: 'solid' },
      { id: 'dim', parentId: 'unsup', text: 'Dimensionality Reduction', subtitle: 'Reduces number of features.', shape: 'card', color: 'lime', cardFill: 'solid' },
      { id: 'anom', parentId: 'unsup', text: 'Anomaly Detection', subtitle: 'Finds unusual data.', shape: 'card', color: 'lime', cardFill: 'solid' },
      { id: 'assoc', parentId: 'unsup', text: 'Association', subtitle: 'Finds relationships between items.', shape: 'card', color: 'lime', cardFill: 'solid' },
      { id: 'semi', parentId: 'root', text: 'Semi-Supervised Learning', subtitle: 'Uses labelled and unlabelled data.', shape: 'card', color: 'yellow' },
      { id: 'rl', parentId: 'root', text: 'Reinforcement Learning', subtitle: 'Learns through actions and rewards/penalties.', shape: 'card', color: 'yellow' },
    ],
    links: [],
  },
  {
    id: 'login-flowchart',
    title: 'Login Validation Flow',
    category: 'flowchart',
    layoutType: 'flowchart',
    themeId: 'classic-blue',
    background: 'plain',
    summary: 'Decision diamond & branches',
    nodes: [
      { id: 'root', parentId: null, text: 'Login (Enter Username & Password)', shape: 'box', color: 'royal' },
      { id: 'val', parentId: 'root', text: 'Validate Username & Password', shape: 'diamond', color: 'royal' },
      { id: 'inv-user', parentId: 'val', text: 'Display "Enter a Valid Username"', edgeLabel: 'Invalid Username', shape: 'box', color: 'royal' },
      { id: 'inv-pass', parentId: 'val', text: 'Display "Enter a Valid Password"', edgeLabel: 'Invalid Password', shape: 'box', color: 'royal' },
      { id: 'blank', parentId: 'val', text: 'Display "Please Fill the Username & Password fields"', edgeLabel: 'Blank Username/Password', shape: 'box', color: 'royal' },
    ],
    links: [],
  },
  {
    id: 'ai-ml-dl-table',
    title: 'AI vs ML vs DL',
    category: 'comparison',
    layoutType: 'comparison',
    themeId: 'classic-blue',
    background: 'plain',
    summary: 'Comparison table matrix',
    table: DEFAULT_COMPARISON_TABLE,
    nodes: [
      { id: 'root', parentId: null, text: 'AI vs ML vs DL' },
      { id: 'ai', parentId: 'root', text: 'Artificial Intelligence' },
      { id: 'ml', parentId: 'root', text: 'Machine Learning' },
      { id: 'dl', parentId: 'root', text: 'Deep Learning' },
    ],
    links: [],
  },
  {
    id: 'even-odd-flowchart',
    title: 'Even or Odd Algorithm',
    category: 'flowchart',
    layoutType: 'flowchart',
    themeId: 'ocean',
    background: 'dots',
    summary: 'Start, I/O, decision & end',
    nodes: [
      { id: 'root', parentId: null, text: 'Start', shape: 'pill' },
      { id: 'input', parentId: 'root', text: 'Read Number N', shape: 'parallelogram' },
      { id: 'check', parentId: 'input', text: 'Is N % 2 == 0 ?', shape: 'diamond' },
      { id: 'even', parentId: 'check', text: 'Print "Even Number"', edgeLabel: 'Yes', shape: 'parallelogram', color: 'emerald' },
      { id: 'odd', parentId: 'check', text: 'Print "Odd Number"', edgeLabel: 'No', shape: 'parallelogram', color: 'amber' },
      { id: 'end', parentId: 'even', text: 'Stop', shape: 'pill' },
    ],
    links: [
      { id: 'lk-odd-end', from: 'odd', to: 'end', label: 'Done' },
    ],
  },
  {
    id: 'bio-hierarchy',
    title: 'Classification of Living Things',
    category: 'hierarchy',
    layoutType: 'hierarchy',
    themeId: 'textbook',
    background: 'plain',
    summary: 'Biology taxonomy chart',
    nodes: [
      { id: 'root', parentId: null, text: 'Classification of Living Organisms', shape: 'box', color: 'sky' },
      { id: 'animals', parentId: 'root', text: 'Animalia', subtitle: 'Multicellular heterotrophs.', shape: 'card', color: 'yellow' },
      { id: 'vert', parentId: 'animals', text: 'Vertebrates', subtitle: 'Have a backbone (Fish, Birds, Mammals).', shape: 'card', color: 'pink' },
      { id: 'invert', parentId: 'animals', text: 'Invertebrates', subtitle: 'No backbone (Insects, Molluscs).', shape: 'card', color: 'pink' },
      { id: 'plants', parentId: 'root', text: 'Plantae', subtitle: 'Autotrophs using photosynthesis.', shape: 'card', color: 'yellow' },
      { id: 'vasc', parentId: 'plants', text: 'Vascular Plants', subtitle: 'Ferns, conifers, flowering plants.', shape: 'card', color: 'lime', cardFill: 'solid' },
      { id: 'nonvasc', parentId: 'plants', text: 'Non-Vascular Plants', subtitle: 'Mosses and liverworts.', shape: 'card', color: 'lime', cardFill: 'solid' },
      { id: 'fungi', parentId: 'root', text: 'Fungi', subtitle: 'Absorb nutrients from organic matter.', shape: 'card', color: 'yellow' },
      { id: 'protist', parentId: 'root', text: 'Protista & Monera', subtitle: 'Mostly single-celled organisms.', shape: 'card', color: 'yellow' },
    ],
    links: [],
  },
  {
    id: 'mitosis-meiosis-table',
    title: 'Mitosis vs Meiosis',
    category: 'comparison',
    layoutType: 'comparison',
    themeId: 'violet',
    background: 'plain',
    summary: 'Biology comparison matrix',
    table: {
      caption: 'Mitosis vs Meiosis Comparison',
      headers: ['Feature', 'Mitosis', 'Meiosis'],
      rows: [
        ['Purpose', 'Growth, tissue repair, and asexual reproduction', 'Production of gametes (sex cells) for sexual reproduction'],
        ['Cell Divisions', '1 nuclear division', '2 consecutive nuclear divisions (Meiosis I & II)'],
        ['Daughter Cells', '2 genetically identical diploid cells (2n)', '4 genetically unique haploid cells (n)'],
        ['Crossing Over', 'Does not occur', 'Occurs during Prophase I, creating genetic variation'],
        ['Occurs In', 'Somatic (body) cells', 'Germ (reproductive) cells'],
      ],
    },
    nodes: [
      { id: 'root', parentId: null, text: 'Mitosis vs Meiosis' },
      { id: 'mitosis', parentId: 'root', text: 'Mitosis' },
      { id: 'meiosis', parentId: 'root', text: 'Meiosis' },
    ],
    links: [],
  },
  {
    id: 'sdlc-process',
    title: 'Software Development Process',
    category: 'process',
    layoutType: 'process',
    themeId: 'ocean',
    background: 'dots',
    summary: '5-stage horizontal pipeline',
    nodes: [
      { id: 'root', parentId: null, text: 'Software Development Life Cycle (SDLC)' },
      { id: 'plan', parentId: 'root', text: '1. Plan', subtitle: 'Define goals & scope' },
      { id: 'p1', parentId: 'plan', text: 'Gather requirements' },
      { id: 'p2', parentId: 'plan', text: 'Feasibility study' },
      { id: 'design', parentId: 'root', text: '2. Design', subtitle: 'Architecture & UI', edgeLabel: 'Specs' },
      { id: 'd1', parentId: 'design', text: 'System diagram' },
      { id: 'd2', parentId: 'design', text: 'Wireframes' },
      { id: 'build', parentId: 'root', text: '3. Build', subtitle: 'Write & review code', edgeLabel: 'Blueprints' },
      { id: 'b1', parentId: 'build', text: 'Frontend & API' },
      { id: 'b2', parentId: 'build', text: 'Code review' },
      { id: 'test', parentId: 'root', text: '4. Test', subtitle: 'Verify quality', edgeLabel: 'Build' },
      { id: 't1', parentId: 'test', text: 'Unit & QA tests' },
      { id: 'deploy', parentId: 'root', text: '5. Deploy', subtitle: 'Release & monitor', edgeLabel: 'Verified' },
      { id: 'dp1', parentId: 'deploy', text: 'Production launch' },
    ],
    links: [],
  },
  {
    id: 'history-timeline',
    title: 'Evolution of Computing',
    category: 'process',
    layoutType: 'process',
    themeId: 'sunset',
    background: 'plain',
    summary: 'Educational history timeline',
    nodes: [
      { id: 'root', parentId: null, text: 'Key Eras in Computing History' },
      { id: 'e1', parentId: 'root', text: '1940s · Vacuum Tubes', subtitle: 'ENIAC & room-sized mainframes' },
      { id: 'e2', parentId: 'root', text: '1950s · Transistors', subtitle: 'Smaller, faster & reliable', edgeLabel: 'Miniaturize' },
      { id: 'e3', parentId: 'root', text: '1970s · Microprocessors', subtitle: 'Personal computers emerge', edgeLabel: 'Silicon IC' },
      { id: 'e4', parentId: 'root', text: '1990s · The Internet', subtitle: 'Global web & mobile devices', edgeLabel: 'Networking' },
      { id: 'e5', parentId: 'root', text: '2020s · AI Era', subtitle: 'Neural models & automation', edgeLabel: 'Scale' },
    ],
    links: [],
  },
  {
    id: 'photosynthesis-concept',
    title: 'Photosynthesis Concept Map',
    category: 'concept',
    layoutType: 'concept',
    themeId: 'mint',
    background: 'dots',
    summary: 'Labeled relationships & cross-link',
    nodes: [
      { id: 'root', parentId: null, text: 'Photosynthesis', subtitle: 'Light-to-chemical energy conversion' },
      { id: 'sun', parentId: 'root', text: 'Sunlight', edgeLabel: 'powered by', shape: 'circle', color: 'amber' },
      { id: 'chloro', parentId: 'sun', text: 'Chlorophyll', edgeLabel: 'absorbed by' },
      { id: 'inputs', parentId: 'root', text: 'Water & CO2', edgeLabel: 'requires', shape: 'rounded' },
      { id: 'stomata', parentId: 'inputs', text: 'Leaves & Roots', edgeLabel: 'enters via' },
      { id: 'outputs', parentId: 'root', text: 'Glucose (C6H12O6)', edgeLabel: 'produces', shape: 'rounded', color: 'emerald' },
      { id: 'oxygen', parentId: 'root', text: 'Oxygen (O2)', edgeLabel: 'releases', shape: 'circle', color: 'sky' },
      { id: 'resp', parentId: 'outputs', text: 'Cellular Energy (ATP)', edgeLabel: 'fuels' },
    ],
    links: [
      { id: 'lk-o2-resp', from: 'oxygen', to: 'resp', label: 'supports respiration' },
    ],
  },
  {
    id: 'ecosystem-concept',
    title: 'Ecosystem Energy Flow',
    category: 'concept',
    layoutType: 'concept',
    themeId: 'textbook',
    background: 'dots',
    summary: 'Ecology concept connections',
    nodes: [
      { id: 'root', parentId: null, text: 'Sun (Solar Energy)', shape: 'circle', color: 'yellow' },
      { id: 'prod', parentId: 'root', text: 'Producers', subtitle: 'Plants & algae', edgeLabel: 'captured by', shape: 'card', color: 'lime' },
      { id: 'prim', parentId: 'prod', text: 'Primary Consumers', subtitle: 'Herbivores', edgeLabel: 'eaten by', shape: 'card', color: 'sky' },
      { id: 'sec', parentId: 'prim', text: 'Secondary Consumers', subtitle: 'Carnivores', edgeLabel: 'preyed on by', shape: 'card', color: 'pink' },
      { id: 'decomp', parentId: 'root', text: 'Decomposers', subtitle: 'Fungi & bacteria', edgeLabel: 'recycle matter', shape: 'card', color: 'amber' },
    ],
    links: [
      { id: 'lk-sec-dec', from: 'sec', to: 'decomp', label: 'organic waste' },
      { id: 'lk-dec-prod', from: 'decomp', to: 'prod', label: 'soil nutrients' },
    ],
  },
  {
    id: 'water-cycle',
    title: 'The Water Cycle',
    category: 'cycle',
    layoutType: 'cycle',
    themeId: 'ocean',
    background: 'dots',
    summary: '4-stage repeating science cycle',
    nodes: [
      { id: 'root', parentId: null, text: 'The Water Cycle', subtitle: 'Continuous movement of water' },
      { id: 'evap', parentId: 'root', text: '1. Evaporation', subtitle: 'Sun heats surface water into vapor', edgeLabel: 'Rises & cools' },
      { id: 'cond', parentId: 'root', text: '2. Condensation', subtitle: 'Vapor cools to form clouds', edgeLabel: 'Droplets grow' },
      { id: 'prec', parentId: 'root', text: '3. Precipitation', subtitle: 'Rain, snow, or hail falls', edgeLabel: 'Flows downhill' },
      { id: 'coll', parentId: 'root', text: '4. Collection', subtitle: 'Returns to oceans, rivers & soil', edgeLabel: 'Heated by sun' },
    ],
    links: [],
  },
  {
    id: 'scientific-method-cycle',
    title: 'Scientific Method',
    category: 'cycle',
    layoutType: 'cycle',
    themeId: 'violet',
    background: 'dots',
    summary: '5-stage inquiry loop',
    nodes: [
      { id: 'root', parentId: null, text: 'Scientific Method', subtitle: 'Iterative inquiry process' },
      { id: 'obs', parentId: 'root', text: '1. Observe', subtitle: 'Ask a clear question' },
      { id: 'hyp', parentId: 'root', text: '2. Hypothesize', subtitle: 'Form a testable prediction' },
      { id: 'exp', parentId: 'root', text: '3. Experiment', subtitle: 'Collect controlled data' },
      { id: 'ana', parentId: 'root', text: '4. Analyze', subtitle: 'Interpret evidence' },
      { id: 'con', parentId: 'root', text: '5. Conclude', subtitle: 'Share & refine theory' },
    ],
    links: [],
  },
  {
    id: 'study-mindmap',
    title: 'Cell Biology Notes',
    category: 'mindmap',
    layoutType: 'mindmap',
    themeId: 'violet',
    background: 'dots',
    summary: 'Classic study mind map',
    nodes: [
      { id: 'root', parentId: null, text: 'Cell biology' },
      { id: 'structure', parentId: 'root', text: 'Cell structure' },
      { id: 'membrane', parentId: 'structure', text: 'Plasma membrane' },
      { id: 'organelles', parentId: 'structure', text: 'Organelles' },
      { id: 'processes', parentId: 'root', text: 'Processes' },
      { id: 'mitosis', parentId: 'processes', text: 'Mitosis' },
      { id: 'osmosis', parentId: 'processes', text: 'Osmosis' },
      { id: 'exam', parentId: 'root', text: 'Exam prep' },
      { id: 'flashcards', parentId: 'exam', text: 'Flashcards' },
      { id: 'practice', parentId: 'exam', text: 'Practice questions' },
    ],
    links: [],
  },
  {
    id: 'launch-mindmap',
    title: 'Product Launch',
    category: 'mindmap',
    layoutType: 'mindmap',
    themeId: 'mint',
    background: 'dots',
    summary: 'Balanced brainstorming map',
    nodes: [
      { id: 'root', parentId: null, text: 'Product launch' },
      { id: 'research', parentId: 'root', text: 'Research' },
      { id: 'interviews', parentId: 'research', text: 'Customer interviews' },
      { id: 'competitors', parentId: 'research', text: 'Competitor scan' },
      { id: 'design', parentId: 'root', text: 'Design' },
      { id: 'wireframes', parentId: 'design', text: 'Wireframes' },
      { id: 'brand', parentId: 'design', text: 'Brand kit' },
      { id: 'build', parentId: 'root', text: 'Build' },
      { id: 'frontend', parentId: 'build', text: 'Frontend' },
      { id: 'backend', parentId: 'build', text: 'Backend' },
      { id: 'launch-day', parentId: 'root', text: 'Launch' },
      { id: 'beta', parentId: 'launch-day', text: 'Beta testers' },
      { id: 'promo', parentId: 'launch-day', text: 'Launch campaign' },
    ],
    links: [],
  },
]

export function getTheme(themeId) {
  return THEMES.find((entry) => entry.id === themeId) ?? THEMES[0]
}

export function getNodeColorPreset(colorId) {
  if (!colorId) return null
  return NODE_COLORS.find((entry) => entry.id === colorId) ?? null
}

export function cloneTable(table) {
  const source = table && Array.isArray(table.headers) && Array.isArray(table.rows)
    ? table
    : DEFAULT_COMPARISON_TABLE
  return {
    caption: typeof source.caption === 'string' ? source.caption : '',
    headers: source.headers.map((cell) => String(cell ?? '')),
    rows: source.rows.map((row) => row.map((cell) => String(cell ?? ''))),
  }
}

export function getFontFamily(fontId) {
  return FONT_FAMILIES.find((entry) => entry.id === fontId) ?? FONT_FAMILIES[0]
}

export function createBlankDoc(layoutType = 'flowchart') {
  const safeType = DIAGRAM_TYPES.some((t) => t.id === layoutType) ? layoutType : 'flowchart'
  const starterLabel = safeType === 'flowchart'
    ? 'Start'
    : safeType === 'hierarchy'
      ? 'Main Title'
      : safeType === 'process'
        ? 'Process Title'
        : safeType === 'cycle'
          ? 'Cycle Center'
          : 'Main Topic'
  const starterShape = safeType === 'flowchart'
    ? 'pill'
    : safeType === 'hierarchy'
      ? 'box'
      : undefined
  const rootNode = { id: 'root', parentId: null, text: starterLabel }
  if (starterShape) rootNode.shape = starterShape

  return {
    layoutType: safeType,
    nodes: [rootNode],
    links: [],
    table: {
      caption: 'Comparison Table',
      headers: ['Attribute', 'Topic A', 'Topic B'],
      rows: [
        ['Feature 1', 'Double-click to edit', 'Double-click to edit'],
        ['Feature 2', 'Add details here', 'Add details here'],
      ],
    },
  }
}

export function freshTemplateDoc(template) {
  return {
    layoutType: template.layoutType || 'mindmap',
    nodes: (template.nodes || []).map((node) => ({ ...node })),
    links: (template.links || []).map((link) => ({ ...link })),
    table: cloneTable(template.table || DEFAULT_COMPARISON_TABLE),
  }
}
