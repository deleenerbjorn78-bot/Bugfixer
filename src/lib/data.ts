import {
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
  limit,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Bug, BugCategory, BugStatus } from './types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const BUGS_COLLECTION = 'bugs';

// The initial data that was in memory
const initialBugs: Omit<Bug, 'id' | 'createdAt' | 'updatedAt'>[] = [
    {
        title: 'API calls fail due to function name collision',
        description:
            'Naming conflict: `generateContent` and `refineContent` exist as both standalone functions (from ContentStudio) and methods on the `api` object. The standalone functions are overriding the `api` calls, preventing the backend from ever being reached. This affects all content generation features.',
        category: 'naming conflict',
        projectId: 'PROJ-A',
        reporter: {
            name: 'Sarah Lee',
            avatarUrl: 'https://picsum.photos/seed/user1/40/40',
        },
        status: 'Fixed',
        solution:
            'Resolved by renaming the conflicting standalone functions to `studioGenerateContent` and `studioRefineContent` to avoid scope collision with the `api` object methods. All callsites have been updated.',
    },
    {
        title: 'Backend validation rejects campaign_id',
        description:
            'The campaign selection dropdown (`<select>`) always returns `selectedCampaign` as a string. However, the FastAPI backend expects an integer for `campaign_id`. This causes a validation error for all campaign-related submissions, as a value like `"1"` is rejected.',
        category: 'type mismatch',
        projectId: 'PROJ-B',
        reporter: {
            name: 'John Doe',
            avatarUrl: 'https://picsum.photos/seed/user2/40/40',
        },
        status: 'Fixed',
        solution: 'Fixed by applying `parseInt(selectedCampaign)` before sending the data to the backend. This ensures the `campaign_id` is of the correct integer type.',
    },
    {
        title: 'User avatars not loading on dashboard',
        description: 'The `Avatar` component on the main dashboard is not displaying user images. The `src` prop seems to be receiving an `undefined` value. This occurs for all users listed in the activity feed.',
        category: 'styling issue',
        projectId: 'PROJ-A',
        reporter: {
            name: 'Maria Garcia',
            avatarUrl: 'https://picsum.photos/seed/user3/40/40',
        },
        status: 'In Progress',
    },
    {
        title: 'Incorrect login redirection loop',
        description: 'After a successful login, users are being redirected back to the login page, creating an infinite loop. This seems to be related to how the authentication token is being stored or checked.',
        category: 'authentication',
        projectId: 'PROJ-C',
        reporter: {
            name: 'Kenji Tanaka',
            avatarUrl: 'https://picsum.photos/seed/user4/40/40',
        },
        status: 'New',
    },
    {
        title: 'Database query fails for new user creation',
        description: 'When attempting to create a new user, a `500 Internal Server Error` is returned. Logs show a SQL error: `column "user_email" does not exist`. The correct column name might be `email`.',
        category: 'database error',
        projectId: 'PROJ-C',
        reporter: {
            name: 'Sarah Lee',
            avatarUrl: 'https://picsum.photos/seed/user1/40/40',
        },
        status: 'New',
    },
];

// Function to seed the database with initial data if it's empty
async function seedDatabase() {
    try {
        const bugsCollection = collection(db, BUGS_COLLECTION);
        const snapshot = await getDocs(query(bugsCollection, limit(1)));
        
        if (snapshot.empty) {
            console.log('Seeding database with initial bug data...');
            const batch = writeBatch(db);
            
            initialBugs.forEach((bugData, index) => {
                const docRef = doc(collection(db, BUGS_COLLECTION));
                const createdAt = new Date();
                createdAt.setDate(createdAt.getDate() - (initialBugs.length - index)); // Spread out creation dates
                
                const bugWithTimestamps = {
                    ...bugData,
                    createdAt: Timestamp.fromDate(createdAt),
                    updatedAt: Timestamp.fromDate(createdAt),
                };
                batch.set(docRef, bugWithTimestamps);
            });
            
            await batch.commit();
            console.log('Database seeded.');
        }
    } catch(e) {
        console.error("Failed to seed database. Ensure Firebase config is correct in .env.local", e);
    }
}

// Helper to convert Firestore doc to Bug type
function fromFirestore(doc: any): Bug {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
        updatedAt: (data.updatedAt as Timestamp).toDate().toISOString(),
    } as Bug;
}

type GetBugsOptions = {
    status?: BugStatus | 'all';
    category?: BugCategory | 'all';
};

seedDatabase();

export async function getBugs(options: GetBugsOptions = {}): Promise<Bug[]> {
    try {
        const bugsCollection = collection(db, BUGS_COLLECTION);
        const conditions = [];

        if (options.status && options.status !== 'all') {
            conditions.push(where('status', '==', options.status));
        }

        if (options.category && options.category !== 'all') {
            conditions.push(where('category', '==', options.category));
        }

        const q = query(bugsCollection, ...conditions, orderBy('updatedAt', 'desc'));
        
        const snapshot = await getDocs(q);
        return snapshot.docs.map(fromFirestore);
    } catch (error) {
        handleFirestoreError(error, OperationType.LIST, BUGS_COLLECTION);
        return []; // Should not reach here as handleFirestoreError throws
    }
}

export async function getBugById(id: string): Promise<Bug | undefined> {
    try {
        const bugDocRef = doc(db, BUGS_COLLECTION, id);
        const docSnap = await getDoc(bugDocRef);

        if (docSnap.exists()) {
            return fromFirestore(docSnap);
        } else {
            return undefined;
        }
    } catch (error) {
        handleFirestoreError(error, OperationType.GET, `${BUGS_COLLECTION}/${id}`);
    }
}

export async function addBug(bugData: Omit<Bug, 'id' | 'createdAt' | 'updatedAt'>): Promise<Bug> {
    try {
        const newBugData = {
            ...bugData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
        };
        const docRef = await addDoc(collection(db, BUGS_COLLECTION), newBugData);
        
        return {
            id: docRef.id,
            ...bugData,
            createdAt: newBugData.createdAt.toDate().toISOString(),
            updatedAt: newBugData.updatedAt.toDate().toISOString(),
        };
    } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, BUGS_COLLECTION);
        throw error; // Should not reach here
    }
}

export async function updateBug(id: string, updateData: Partial<Omit<Bug, 'id'>>): Promise<Bug | undefined> {
    try {
        const bugDocRef = doc(db, BUGS_COLLECTION, id);

        const dataToUpdate: { [key: string]: any } = {
            ...updateData,
            updatedAt: Timestamp.now(),
        };

        await updateDoc(bugDocRef, dataToUpdate);

        const docSnap = await getDoc(bugDocRef);
        if(docSnap.exists()) {
            return fromFirestore(docSnap);
        }
    } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${BUGS_COLLECTION}/${id}`);
    }
}
