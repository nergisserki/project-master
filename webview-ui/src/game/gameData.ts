/**
 * gameData.ts
 * Type definitions and static game content.
 */

export interface TaskOutcome {
  time: number;
  score: number;
  budget: number;
}

export interface TaskStepTalk {
  type: 'talk';
  npc: NpcId;
  dialogueId: string;
}

export interface TaskStepOrdering {
  type: 'ordering';
  question: string;
  items: string[];
  correctOrder: number[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepMatching {
  type: 'matching';
  question: string;
  leftItems: string[];
  rightItems: string[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepMemory {
  type: 'memory';
  question: string;
  pairs: { concept: string; definition: string }[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepWiring {
  type: 'wiring';
  question: string;
  sources: string[];
  targets: string[];
  correctWires: [number, number][];
  explanation: string;
  learningNote: string;
}

export interface TaskStepMinesweeper {
  type: 'minesweeper';
  question: string;
  gridRows: number;
  gridCols: number;
  mineCount: number;
  explanation: string;
  learningNote: string;
}

export interface TaskStepPipe {
  type: 'pipe';
  question: string;
  gridRows: number;
  gridCols: number;
  explanation: string;
  learningNote: string;
}

export interface TaskStepCrossword {
  type: 'crossword';
  question: string;
  words: { word: string; clue: string; row: number; col: number; dir: 'across' | 'down' }[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepBalanceBeam {
  type: 'balance_beam';
  question: string;
  scenarios: {
    title: string;
    desc: string;
    choices: {
      text: string;
      effect: { scope?: number; time?: number; cost?: number; satisfaction?: number };
    }[];
  }[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepAuction {
  type: 'auction';
  question: string;
  budget: number;
  resources: {
    name: string;
    desc: string;
    value: number;
    essential: boolean;
    minBid: number;
  }[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepDetective {
  type: 'detective';
  question: string;
  sources: Record<string, string[]>;
  hypotheses: { text: string; correct: boolean }[];
  correctClues: string[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepConveyor {
  type: 'conveyor';
  question: string;
  stations: string[];
  items: { text: string; station: string }[];
  speedMs?: number;
  explanation: string;
  learningNote: string;
}

export interface TaskStepMaze {
  type: 'maze';
  question: string;
  questions: { q: string; options: string[]; correct: number }[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepRecipe {
  type: 'recipe';
  question: string;
  target: string;
  requiredSlots: string[];
  ingredients: { name: string; slot: string; group: string }[];
  incompatible: [string, string][];
  explanation: string;
  learningNote: string;
}

export interface TaskStepTimeline {
  type: 'timeline';
  question: string;
  sprintCapacity: number;
  sprintCount: number;
  stories: { name: string; sp: number; priority: number }[];
  explanation: string;
  learningNote: string;
}

export interface TaskStepTetrisLayers {
  type: 'tetris_layers';
  question: string;
  layers: string[];
  blocks: { name: string; layer: string }[];
  explanation: string;
  learningNote: string;
}

export type TaskStep =
  | TaskStepTalk
  | TaskStepOrdering
  | TaskStepMatching
  | TaskStepMemory
  | TaskStepWiring
  | TaskStepMinesweeper
  | TaskStepPipe
  | TaskStepCrossword
  | TaskStepBalanceBeam
  | TaskStepAuction
  | TaskStepDetective
  | TaskStepConveyor
  | TaskStepMaze
  | TaskStepRecipe
  | TaskStepTimeline
  | TaskStepTetrisLayers;

export type TaskStatus = 'locked' | 'available' | 'active' | 'completed';

export interface TaskDefinition {
  id: string;
  title: string;
  description: string;
  learning: string;
  duration_days: number;
  outcome: TaskOutcome;
  steps: TaskStep[];
}

export interface DialogueOption {
  text: string;
  next?: string;
}

export interface DialogueEntry {
  id: string;
  text: string;
  options: DialogueOption[];
}

export interface DayEndMetrics {
  time: number;
  budget: number;
  customer_satisfaction: number;
}

export interface DayCycleData {
  day_start: string;
  day_end: {
    summary: string;
    metrics_update: DayEndMetrics;
    next_day_tasks: string[];
  };
}

export interface TooltipEntry {
  task_id: string;
  tooltip: string;
}

export type NpcId = 'manager' | 'it_support' | 'employee' | 'customer' | 'qa';

export const TASKS: TaskDefinition[] = [
  {
    id: 'ch2_req_func',
    title: 'Requirement Battle: Functional Match',
    description:
      'MegaSoft is stealing customers with a faster ordering system. Talk to the manager and match the requirements that will help us beat them.',
    learning: 'Differences between functional and quality requirements',
    duration_days: 1,
    outcome: { time: 5, score: 25, budget: -2 },
    steps: [
      { type: 'talk', npc: 'manager', dialogueId: 'd_req_func' },
      {
        type: 'matching',
        question: 'Match each system requirement with the right category:',
        leftItems: [
          'AI Order Integration',
          '24/7 Reliable Server (Non-Functional)',
          'Credit Card Encryption (Non-Functional)',
          'Fast Delivery Algorithm',
        ],
        rightItems: [
          'A direct feature the system will provide',
          'A quality target that keeps the service available',
          'A quality target that protects the system',
          'A feature that speeds up delivery before the competitor',
        ],
        explanation: 'The categories are mixed up. Review what the system does versus how well it works.',
        learningNote:
          'Functional requirements describe what the system does. Non-functional requirements describe how well it works.',
      },
    ],
  },
  {
    id: 'ch2_req_nonfunc',
    title: 'Speed and Reliability Match (FURPS+)',
    description:
      'Learn why MegaSoft keeps crashing, then match the FURPS+ quality criteria that can win customers back.',
    learning: 'Quality and reliability through the FURPS+ model',
    duration_days: 1,
    outcome: { time: 8, score: 40, budget: -4 },
    steps: [
      { type: 'talk', npc: 'employee', dialogueId: 'd_req_nonfunc' },
      { type: 'talk', npc: 'qa', dialogueId: 'd_req_qa' },
      {
        type: 'matching',
        question: 'Match each FURPS+ quality criterion to its goal:',
        leftItems: ['Functionality', 'Usability', 'Reliability', 'Performance'],
        rightItems: [
          'The features directly provided by the system',
          'An interface that is clear and easy to use',
          'Stable operation without crashes',
          'Fast response under real usage',
        ],
        explanation: 'The campaign failed because the quality goals were matched incorrectly.',
        learningNote:
          'In FURPS+, Reliability is about stability and Performance is about speed.',
      },
    ],
  },
  {
    id: 'ch2_scenario_req',
    title: 'Crisis: Requirement Analysis Order',
    description:
      'MegaSoft is ahead on speed. Put the requirement analysis steps in the right order to solve the performance crisis.',
    learning: 'Logical sequencing of system requirement analysis',
    duration_days: 1,
    outcome: { time: 6, score: 35, budget: -2 },
    steps: [
      {
        type: 'ordering',
        question:
          'Customers complain that the order page opens in 5 seconds. Put the analysis steps in the correct order:',
        items: [
          'Identify MegaSoft weaknesses (competitive analysis)',
          'Interview customers and gather requirements',
          'Classify requirements as functional or quality requirements',
          'Validate documented requirements with QA',
        ],
        correctOrder: [0, 1, 2, 3],
        explanation: 'The sequence is wrong, so the analysis process stalled. Try the order again.',
        learningNote:
          'A solid analysis sequence turns vague complaints into measurable improvement targets.',
      },
    ],
  },
  {
    id: 'ch2_req_conveyor',
    title: 'Requirement Factory: Fast Sorting',
    description:
      'Requirements are arriving fast. Sort each conveyor item into Functional, Non-Functional, or Constraint before it falls.',
    learning: 'Fast requirement classification under time pressure',
    duration_days: 1,
    outcome: { time: 4, score: 35, budget: -2 },
    steps: [
      { type: 'talk', npc: 'qa', dialogueId: 'd_req_conveyor' },
      {
        type: 'conveyor',
        question: 'Route each moving requirement to the correct station:',
        stations: ['Functional', 'Non-Functional', 'Constraint'],
        items: [
          { text: 'The user can sign in', station: 'Functional' },
          { text: 'Page response time must be under 1 second', station: 'Non-Functional' },
          { text: 'Only Java may be used', station: 'Constraint' },
          { text: 'The user can search products', station: 'Functional' },
          { text: 'The system must run with 99.9% stability', station: 'Non-Functional' },
        ],
        speedMs: 4000,
        explanation: 'You were too slow or routed the requirement incorrectly.',
        learningNote: 'Fast, steady classification helps you separate features, quality targets, and constraints.',
      },
    ],
  },
  {
    id: 'ch2_usecase_modeling',
    title: 'Visual Analysis: Use Case Modeling Puzzle',
    description:
      'MegaSoft has an incomplete Use Case diagram. Talk to the manager and match actors with use cases to map the system.',
    learning: 'Actors and functions in Use Case diagrams',
    duration_days: 1,
    outcome: { time: 8, score: 45, budget: -3 },
    steps: [
      { type: 'talk', npc: 'manager', dialogueId: 'd_usecase_modeling' },
      {
        type: 'matching',
        question: 'Match each Use Case diagram element with the correct definition:',
        leftItems: ['Customer (Actor)', 'Customer Service Rep (Actor)', 'Search Product (Use Case)', 'Checkout (Use Case)'],
        rightItems: [
          'External user who interacts with the system',
          'Company employee who enters phone orders',
          'Core function where a user searches the catalog',
          'Main process where cart items are paid for and confirmed',
        ],
        explanation: 'The UML connections do not match the intended responsibilities.',
        learningNote:
          'Actors are outside users or systems. Use Cases are system functions that deliver value.',
      },
    ],
  },
  {
    id: 'ch2_process_cleanup',
    title: 'Clean the Old Process: Bottleneck Hunt',
    description:
      'The current As-Is workflow has bottlenecks. Reveal healthy process steps and flag the unnecessary approvals.',
    learning: 'Finding bottlenecks and unnecessary steps in a workflow',
    duration_days: 1,
    outcome: { time: 15, score: 60, budget: -5 },
    steps: [
      { type: 'talk', npc: 'employee', dialogueId: 'd_process_cleanup' },
      {
        type: 'minesweeper',
        question:
          'Reveal safe workflow steps. Numbers show nearby bottlenecks. Right-click faulty steps to flag them.',
        gridRows: 6,
        gridCols: 6,
        mineCount: 5,
        explanation: 'A critical process step or approval was removed by mistake.',
        learningNote: 'Removing unnecessary approvals turns an As-Is process into a faster To-Be process.',
      },
    ],
  },
  {
    id: 'ch2_testing_stages',
    title: 'Quality Validation: Software Test Levels',
    description:
      'Talk to QA, choose the right testing levels, and clear system bugs before MegaSoft recovers.',
    learning: 'Unit, integration, system, and acceptance testing',
    duration_days: 1,
    outcome: { time: 9, score: 55, budget: -4 },
    steps: [
      { type: 'talk', npc: 'qa', dialogueId: 'd_testing_stages' },
      {
        type: 'matching',
        question: 'Match each bug type with the testing level that should catch it:',
        leftItems: ['Unit Bug', 'Integration Bug', 'System Bug', 'Acceptance Bug'],
        rightItems: [
          'A small syntax or calculation issue inside code',
          'Two modules cannot communicate correctly',
          'The server crashes or slows under heavy load',
          'The customer dislikes the design or user experience',
        ],
        explanation: 'The wrong test level was chosen for the bug type.',
        learningNote:
          'Unit tests validate code units, integration tests validate module links, system tests validate the whole system, and UAT validates customer expectations.',
      },
    ],
  },
  {
    id: 'ch3_erd_design',
    title: 'Data Architect: ER Diagram Design',
    description:
      'MegaSoft has duplicate data everywhere. Match ER concepts to definitions and build a cleaner data model.',
    learning: 'Conceptual data modeling with ER diagrams',
    duration_days: 2,
    outcome: { time: 8, score: 55, budget: -5 },
    steps: [
      { type: 'talk', npc: 'employee', dialogueId: 'd_erd_design' },
      {
        type: 'memory',
        question: 'Flip the cards and match each ER concept with its definition:',
        pairs: [
          { concept: 'Entity', definition: 'A core object stored in the database, such as Customer or Order' },
          { concept: 'Attribute', definition: 'A property or data item of an entity, such as Name or Price' },
          { concept: 'Primary Key', definition: 'A special attribute that uniquely identifies each record' },
          { concept: 'Relationship', definition: 'A connection between two entities, such as 1:N or M:N' },
          { concept: 'Foreign Key', definition: 'An attribute that references the primary key of another table' },
          { concept: 'Cardinality', definition: 'A constraint that describes how many records can participate in a relationship' },
        ],
        explanation: 'The cards do not match. Review the data-modeling concepts and try again.',
        learningNote:
          'Entities store information, attributes describe them, keys identify or connect rows, and relationships define how data is linked.',
      },
    ],
  },
  {
    id: 'ch3_sequence_diagram',
    title: 'Message Traffic: Sequence Diagram Operation',
    description:
      'MegaSoft collapsed because its modules stopped communicating. Connect the message wires in chronological order.',
    learning: 'Object interaction modeling with Sequence diagrams',
    duration_days: 2,
    outcome: { time: 7, score: 50, budget: -4 },
    steps: [
      { type: 'talk', npc: 'it_support', dialogueId: 'd_sequence_diagram' },
      {
        type: 'wiring',
        question: 'Connect each source object to the correct target message in order:',
        sources: ['Customer', 'Order Form', 'Inventory Service', 'Order Form', 'Payment Service', 'Order Form'],
        targets: [
          'Order Form: Send products',
          'Inventory Service: Check stock',
          'Order Form: Return stock approval',
          'Payment Service: Start payment',
          'Order Form: Return payment approval',
          'Customer: Show confirmation',
        ],
        correctWires: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]],
        explanation: 'The message flow broke because the wires were connected incorrectly.',
        learningNote:
          'Sequence diagrams show messages between lifelines in chronological order.',
      },
    ],
  },
  {
    id: 'ch3_state_machine',
    title: 'State Machine: Order Lifecycle',
    description:
      'MegaSoft loses orders because it cannot track state. Order the lifecycle of an order object.',
    learning: 'Modeling object states and transitions with State Machine diagrams',
    duration_days: 1,
    outcome: { time: 5, score: 45, budget: -2 },
    steps: [
      { type: 'talk', npc: 'manager', dialogueId: 'd_state_machine' },
      {
        type: 'ordering',
        question: 'Place the order states in the correct lifecycle order:',
        items: ['Paid', 'Created', 'Shipped', 'Processing', 'Delivered', 'Pending Payment'],
        correctOrder: [1, 5, 0, 3, 2, 4],
        explanation: 'The state transitions are wrong, so orders got stuck in the warehouse.',
        learningNote:
          'Objects move between states when events occur. A clear State Machine prevents lost orders.',
      },
    ],
  },
  {
    id: 'ch4_class_diagram',
    title: 'Class Diagram: Bug Smasher',
    description:
      'The OOP design is messy. Use the right Class Diagram concepts to smash the errors.',
    learning: 'Class, attribute, method, inheritance, and composition',
    duration_days: 1,
    outcome: { time: 6, score: 40, budget: -3 },
    steps: [
      { type: 'talk', npc: 'employee', dialogueId: 'd_class_diagram' },
      {
        type: 'matching',
        question: 'Smash each floating Class Diagram example with the correct OOP hammer:',
        leftItems: [
          'Student, Course, Invoice',
          'name, age, birthDate',
          'enroll(), resetPassword(), addToCart()',
          'Car -> Vehicle, Cat -> Animal',
        ],
        rightItems: ['Class Hammer', 'Attribute Hammer', 'Method Hammer', 'Inheritance Hammer'],
        explanation: 'Wrong hammer. The OOP structure was compiled incorrectly.',
        learningNote:
          'Class diagrams describe classes, their attributes, their methods, and their relationships.',
      },
    ],
  },
  {
    id: 'ch4_oop_crossword',
    title: 'Concept Maze: OOP Crossword',
    description:
      'Solve the crossword by typing core object-oriented programming terms.',
    learning: 'OOP terminology: encapsulation, inheritance, polymorphism, abstraction',
    duration_days: 1,
    outcome: { time: 4, score: 35, budget: -2 },
    steps: [
      { type: 'talk', npc: 'employee', dialogueId: 'd_oop_crossword' },
      {
        type: 'crossword',
        question: 'Follow the clues and fill the crossword with the correct terms:',
        words: [
          { word: 'INHERITANCE', clue: 'A subclass receives behavior from a superclass', row: 0, col: 0, dir: 'across' },
          { word: 'CLASS', clue: 'A template used to create objects', row: 0, col: 0, dir: 'down' },
          { word: 'OBJECT', clue: 'A concrete instance created from a class', row: 2, col: 2, dir: 'across' },
        ],
        explanation: 'Some words are missing or misspelled. Check the clues again.',
        learningNote: 'The crossword reinforces core OOP terminology through recall.',
      },
    ],
  },
  {
    id: 'ch5_architecture_maze',
    title: 'Architecture Maze: Decision Journey',
    description:
      'Make architecture decisions with IT Support and escape the maze with as few mistakes as possible.',
    learning: 'Architecture trade-offs: Monolith vs Microservices, SQL vs NoSQL, REST vs GraphQL',
    duration_days: 1,
    outcome: { time: 5, score: 40, budget: -2 },
    steps: [
      { type: 'talk', npc: 'it_support', dialogueId: 'd_architecture_maze' },
      {
        type: 'maze',
        question: 'Choose the best architecture decision at each junction:',
        questions: [
          { q: 'Small team, simple project. Which architecture fits best?', options: ['Monolith', 'Microservices'], correct: 0 },
          { q: 'Each service must scale independently. Which architecture fits best?', options: ['Monolith', 'Microservices'], correct: 1 },
          { q: 'Relational data and ACID transactions are required. Which database fits best?', options: ['SQL (PostgreSQL)', 'NoSQL (MongoDB)'], correct: 0 },
        ],
        explanation: 'The wrong decision led to a dead end. Step back and choose again.',
        learningNote: 'Good architecture is about trade-offs, not one-size-fits-all choices.',
      },
    ],
  },
  {
    id: 'ch3_system_tower',
    title: 'System Tower: Final Architecture Duel',
    description:
      'Build a stable, secure, high-performance architecture and avoid unnecessary scope.',
    learning: 'Balancing stability, security, performance, and scope',
    duration_days: 1,
    outcome: { time: 10, score: 75, budget: -5 },
    steps: [
      { type: 'talk', npc: 'manager', dialogueId: 'd_system_tower' },
      {
        type: 'ordering',
        question: 'Stack the system tower layers from bottom to top:',
        items: ['Database Layer', 'Data Access Layer', 'Business Logic Layer', 'Presentation Layer'],
        correctOrder: [0, 1, 2, 3],
        explanation: 'The tower became unstable because the layers were stacked incorrectly.',
        learningNote: 'Layered architecture keeps responsibilities clear and systems easier to change.',
      },
    ],
  },
  {
    id: 'ch6_layered_tetris',
    title: 'Layered Architecture: Architecture Tetris',
    description:
      'Place falling components such as Controller, Service, Repository, and Table into the correct layer.',
    learning: 'Presentation, Business Logic, Data Access, and Database layers',
    duration_days: 1,
    outcome: { time: 6, score: 50, budget: -3 },
    steps: [
      { type: 'talk', npc: 'it_support', dialogueId: 'd_layered_tetris' },
      {
        type: 'tetris_layers',
        question: 'Place each falling component into the correct architecture layer:',
        layers: ['Presentation', 'Business Logic', 'Data Access', 'Database'],
        blocks: [
          { name: 'React Component', layer: 'Presentation' },
          { name: 'OrderService', layer: 'Business Logic' },
          { name: 'UserRepository', layer: 'Data Access' },
          { name: 'SQL Table', layer: 'Database' },
        ],
        explanation: 'A block was placed in the wrong layer and locked the row.',
        learningNote: 'Layered architecture works when each component stays in its proper responsibility.',
      },
    ],
  },
  {
    id: 'ch6_iron_triangle',
    title: 'Triple Balance: Project Management Simulation',
    description:
      'Make critical decisions while balancing time, resource effort, scope, and customer satisfaction.',
    learning: 'Iron Triangle balance, stakeholder needs, and constraint management',
    duration_days: 2,
    outcome: { time: 7, score: 55, budget: -3 },
    steps: [
      { type: 'talk', npc: 'manager', dialogueId: 'd_iron_triangle' },
      {
        type: 'balance_beam',
        question: 'Keep the project balanced while responding to customer scenarios:',
        scenarios: [
          {
            title: 'Scope Change',
            desc: 'The customer urgently wants three new AI features.',
            choices: [
              { text: 'Accept all of them', effect: { scope: 20, time: 15, cost: 10 } },
              { text: 'Accept one of them', effect: { scope: 7, time: 5, cost: 3 } },
              { text: 'Reject the request', effect: { scope: 0, time: 0, cost: 0, satisfaction: -15 } },
            ],
          },
          {
            title: 'Developer Leaves',
            desc: 'A critical backend developer leaves the project.',
            choices: [
              { text: 'Hire a senior consultant now', effect: { scope: 0, time: 4, cost: 20 } },
              { text: 'Continue with the current team', effect: { scope: -10, time: 18, cost: 0 } },
            ],
          },
        ],
        explanation: 'One of the balance bars passed the safe limit and the project collapsed.',
        learningNote: 'Project management is a constant trade-off between scope, time, effort, and satisfaction.',
      },
    ],
  },
  {
    id: 'ch6_resource_auction',
    title: 'Resource Auction: Priority Battle',
    description:
      'Use limited resource rights to secure the critical infrastructure before competitors do.',
    learning: 'Resource planning, prioritization, and make-or-buy thinking',
    duration_days: 1,
    outcome: { time: 5, score: 45, budget: -6 },
    steps: [
      { type: 'talk', npc: 'manager', dialogueId: 'd_resource_auction' },
      {
        type: 'auction',
        question: 'Bid carefully and secure the critical resources:',
        budget: 100,
        resources: [
          { name: 'PostgreSQL Server', desc: 'Required database infrastructure', value: 25, essential: true, minBid: 12 },
          { name: 'AWS Cloud Hosting', desc: 'Required hosting infrastructure', value: 20, essential: true, minBid: 15 },
          { name: 'CI/CD Pro License', desc: 'Optional deployment automation', value: 12, essential: false, minBid: 5 },
        ],
        explanation: 'Critical resources were missed, so the project could not be deployed.',
        learningNote: 'Limited resources should go first to essential infrastructure.',
      },
    ],
  },
  {
    id: 'ch7_agile_sprint',
    title: 'Sprint Planning: Scrum Simulation',
    description:
      'Place Product Backlog stories into sprints without exceeding the 20 SP sprint capacity.',
    learning: 'Scrum, sprint backlog, velocity, and story points',
    duration_days: 2,
    outcome: { time: 8, score: 60, budget: -4 },
    steps: [
      { type: 'talk', npc: 'manager', dialogueId: 'd_agile_sprint' },
      {
        type: 'timeline',
        question: 'Place user stories into sprint plans without exceeding 20 SP per sprint:',
        sprintCapacity: 20,
        sprintCount: 3,
        stories: [
          { name: 'User Login', sp: 5, priority: 1 },
          { name: 'Product Listing', sp: 8, priority: 2 },
          { name: 'Cart Operations', sp: 8, priority: 3 },
          { name: 'Payment Integration', sp: 13, priority: 4 },
        ],
        explanation: 'A sprint exceeded capacity and the team burned out.',
        learningNote: 'Balanced sprint planning respects velocity and team capacity.',
      },
    ],
  },
  {
    id: 'ch8_tech_stack_recipe',
    title: 'Technology Recipe: Stack Alchemy',
    description:
      'Combine compatible technologies such as React, Node, and Redis. Incompatible choices break the stack.',
    learning: 'Technology stack integration and component compatibility',
    duration_days: 1,
    outcome: { time: 5, score: 45, budget: -3 },
    steps: [
      { type: 'talk', npc: 'it_support', dialogueId: 'd_tech_stack_recipe' },
      {
        type: 'recipe',
        question: 'Build a compatible technology stack for the target system:',
        target: 'Secure and scalable e-commerce system',
        requiredSlots: ['Frontend', 'Backend', 'Database', 'Cache'],
        ingredients: [
          { name: 'React', slot: 'Frontend', group: 'frontend' },
          { name: 'Angular', slot: 'Frontend', group: 'frontend' },
          { name: 'Spring Boot', slot: 'Backend', group: 'backend' },
          { name: 'PostgreSQL', slot: 'Database', group: 'db' },
          { name: 'Redis', slot: 'Cache', group: 'cache' },
        ],
        incompatible: [['React', 'Angular']],
        explanation: 'Two conflicting frontend frameworks were combined in the same stack.',
        learningNote: 'A working stack uses compatible components with clear roles.',
      },
    ],
  },
  {
    id: 'ch8_system_detective',
    title: 'System Detective: Failure Investigation',
    description:
      'The system is down. Inspect logs, customer complaints, and charts to identify the root cause.',
    learning: 'Root Cause Analysis, incident diagnosis, and debugging',
    duration_days: 2,
    outcome: { time: 8, score: 60, budget: -4 },
    steps: [
      { type: 'talk', npc: 'it_support', dialogueId: 'd_system_detective' },
      {
        type: 'detective',
        question: 'Review the evidence sources and identify the system failure root cause:',
        sources: {
          'Log File': [
            '10:15:22 - WARN: DB connection pool is 80% full',
            '10:30:45 - ERROR: DB connection timeout (timeout: 30s)',
            '10:31:02 - ERROR: Connection pool exhausted - 0 available',
          ],
          Complaints: [
            '"The page froze completely around 10:30."',
            '"I received a server error while paying."',
          ],
          Charts: ['DB connection count: 5 at 10:00 -> 50 at 10:30 (MAX)'],
        },
        hypotheses: [
          { text: 'The system crashed because CPU usage was too high', correct: false },
          { text: 'The DB connection pool was exhausted because of a connection leak', correct: true },
          { text: 'The server locked up because RAM was insufficient', correct: false },
        ],
        correctClues: ['DB connection timeout', 'Connection pool exhausted', 'DB connection count: 50 (MAX)'],
        explanation: 'The root-cause hypothesis is wrong or the evidence is incomplete.',
        learningNote: 'Root Cause Analysis connects symptoms, evidence, and the actual failure mechanism.',
      },
    ],
  },
];

export const DIALOGUES: Record<NpcId, DialogueEntry[]> = {
  manager: [
    {
      id: 'd_req_func',
      text: 'Before designing the new system, we must define what it needs to do. Functional requirements describe system behavior, such as letting users add products to a cart. Analyze this at your desk.',
      options: [{ text: 'Understood. I am going to my desk.' }],
    },
    {
      id: 'd_usecase_modeling',
      text: 'Great progress. Now we need to visualize the requirements. Use Case diagrams show system boundaries and who performs each function.',
      options: [{ text: 'Understood. I will model the diagram now.' }],
    },
    {
      id: 'd_system_tower',
      text: 'Ready for the final duel with MegaSoft? The customer expects a stable, secure, high-performance architecture. Build the tower with the right layers.',
      options: [{ text: 'Understood. I will start building the tower.' }],
    },
    {
      id: 'd_state_machine',
      text: 'Customers cannot see where their orders are. Model the order object states from creation to delivery.',
      options: [{ text: 'I will design the State Machine now.' }],
    },
    {
      id: 'd_iron_triangle',
      text: 'You must balance project constraints: time, resource effort, and scope. Make decisions without breaking the project.',
      options: [{ text: 'I am ready to balance the project.' }],
    },
    {
      id: 'd_resource_auction',
      text: 'The resource auction is starting. With limited rights, you must secure the best infrastructure and team resources.',
      options: [{ text: 'I am entering the auction.' }],
    },
    {
      id: 'd_agile_sprint',
      text: 'We are moving to Agile. Plan the sprints and organize the backlog without exceeding velocity.',
      options: [{ text: 'I am starting sprint planning.' }],
    },
  ],
  employee: [
    {
      id: 'd_req_nonfunc',
      text: 'What the system does matters, but how well it does it matters too. Watch performance, security, and usability. Talk to QA next.',
      options: [{ text: 'Thanks. I am going to QA.' }],
    },
    {
      id: 'd_erd_design',
      text: 'Our database structure is chaotic. An ER diagram can help us model entities and relationships clearly.',
      options: [{ text: 'Understood. I will design the data model.' }],
    },
    {
      id: 'd_process_cleanup',
      text: 'Our current workflow is full of unnecessary approvals and bottlenecks. Clean it up from your desk.',
      options: [{ text: 'I will optimize the process.' }],
    },
    {
      id: 'd_class_diagram',
      text: 'The code structure is tangled. Use Class Diagram concepts to separate classes, attributes, methods, and relationships.',
      options: [{ text: 'I will clean up the Class Diagram.' }],
    },
    {
      id: 'd_oop_crossword',
      text: 'How well do you know OOP terminology? Solve the crossword to reinforce the concepts.',
      options: [{ text: 'I am solving the crossword.' }],
    },
  ],
  qa: [
    {
      id: 'd_req_qa',
      text: 'Reliability and Performance are core quality criteria. Set measurable quality targets, then complete the NFR matching task.',
      options: [{ text: 'I am going back to my desk.' }],
    },
    {
      id: 'd_testing_stages',
      text: 'Modeling requirements is not enough. Validation is critical. Match each test level with its focus area.',
      options: [{ text: 'I will connect the test levels.' }],
    },
    {
      id: 'd_req_conveyor',
      text: 'Requirements are coming fast. Classify them quickly and route them to the right place.',
      options: [{ text: 'I am moving to the conveyor.' }],
    },
  ],
  it_support: [
    {
      id: 'd_sequence_diagram',
      text: 'Sequence diagrams show the order in which objects send messages. Lifelines represent participants, and arrows represent messages.',
      options: [{ text: 'I will model the message flow.' }],
    },
    {
      id: 'd_architecture_maze',
      text: 'We need architecture decisions. Monolith or Microservices? SQL or NoSQL? Each choice has consequences.',
      options: [{ text: 'I am entering the architecture maze.' }],
    },
    {
      id: 'd_layered_tetris',
      text: 'The system needs correct layered architecture. Every component belongs in the right layer.',
      options: [{ text: 'I am ready for architecture tetris.' }],
    },
    {
      id: 'd_tech_stack_recipe',
      text: 'We must choose the technology stack for the new project. Select compatible components and build a working system.',
      options: [{ text: 'I will prepare the technology recipe.' }],
    },
    {
      id: 'd_system_detective',
      text: 'The system is down and customers cannot access it. Inspect logs and charts to find the root cause.',
      options: [{ text: 'I will start the investigation.' }],
    },
  ],
  customer: [],
};

export const DAY_CYCLE: DayCycleData = {
  day_start: 'A new day begins. MegaSoft is still moving, so talk to NPCs and collect your next tasks.',
  day_end: {
    summary: 'Today\'s tasks are complete. More difficult analysis work is waiting tomorrow.',
    metrics_update: { time: -5, budget: -5, customer_satisfaction: 15 },
    next_day_tasks: [],
  },
};

export const TOOLTIPS: TooltipEntry[] = TASKS.map((task) => ({
  task_id: task.id,
  tooltip: `Completed: ${task.learning}.`,
}));

export function getTaskById(id: string): TaskDefinition | undefined {
  return TASKS.find((t) => t.id === id);
}

export function getTooltipForTask(taskId: string): string | undefined {
  return TOOLTIPS.find((t) => t.task_id === taskId)?.tooltip;
}

export function getDialoguesForNpc(npcId: NpcId): DialogueEntry[] {
  return DIALOGUES[npcId] ?? [];
}

export function getActiveDialogueForNpc(
  npcId: NpcId,
  activeTasks: { taskId: string; dialogueId: string }[],
): (DialogueEntry & { taskId: string }) | null {
  const entries = DIALOGUES[npcId] ?? [];
  for (const active of activeTasks) {
    const entry = entries.find((e) => e.id === active.dialogueId);
    if (entry) return { ...entry, taskId: active.taskId };
  }
  return null;
}

export const NPC_IDS: Record<NpcId, number> = {
  manager: -100,
  it_support: -101,
  employee: -102,
  customer: -103,
  qa: -104,
};

export const NPC_LABELS: Record<NpcId, string> = {
  manager: 'Manager',
  it_support: 'IT Support',
  employee: 'Employee',
  customer: 'Customer',
  qa: 'QA Specialist',
};

export const NPC_EMOJIS: Record<NpcId, string> = {
  manager: '👔',
  it_support: '💻',
  employee: '📋',
  customer: '🛒',
  qa: '🔍',
};

export const PLAYER_ID = -200;

export const ALL_NPC_IDS = Object.keys(NPC_IDS) as NpcId[];
