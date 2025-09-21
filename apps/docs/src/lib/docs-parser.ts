import { promises as fs } from 'fs';
import path from 'path';

export interface NavigationItem {
	title: string;
	url: string;
	items?: NavigationItem[];
	isActive?: boolean;
}

export interface NavigationData {
	versions: string[];
	navMain: NavigationItem[];
}

export interface DocumentMetadata {
	title: string;
	url: string;
	path: string;
	category?: string;
	version: string;
}

function cleanTitle(filename: string): string {
	// Remove file extension
	let title = filename.replace(/\.(md|mdx)$/, '');

	// Replace common separators with spaces
	title = title.replace(/[-_]/g, ' ');

	// Title case the words
	return title.replace(/\b\w/g, l => l.toUpperCase());
}

function generateUrl(version: string, category: string, filename: string): string {
	const nameNoExt = filename.replace(/\.(md|mdx)$/, '');
	if (filename === 'main.md' || filename === 'main.mdx') {
		return `/docs/${encodeURIComponent(version)}`;
	}
	return `/docs/${encodeURIComponent(version)}/${encodeURIComponent(category)}/${encodeURIComponent(nameNoExt)}`;
}

async function scanDirectory(dirPath: string, version: string): Promise<DocumentMetadata[]> {
	const entries = await fs.readdir(dirPath, { withFileTypes: true });
	const documents: DocumentMetadata[] = [];

	for (const entry of entries) {
		if (entry.isDirectory()) {
			const categoryPath = path.join(dirPath, entry.name);
			const categoryDocuments = await scanDirectory(categoryPath, version);
			documents.push(...categoryDocuments);
		} else if (entry.isFile() && (entry.name.endsWith('.md') || entry.name.endsWith('.mdx'))) {
			const metadata: DocumentMetadata = {
				title: cleanTitle(entry.name),
				url: generateUrl(version, path.basename(dirPath), entry.name),
				path: path.join(dirPath, entry.name),
				category: path.basename(dirPath),
				version
			};
			documents.push(metadata);
		}
	}

	return documents;
}

export async function getNavigationData(): Promise<NavigationData> {
	const docsPath = path.join(process.cwd(), 'static', 'docs');

	try {
		const entries = await fs.readdir(docsPath, { withFileTypes: true });

		// Get versions (directory names)
		const versions = entries
			.filter(entry => entry.isDirectory())
			.map(entry => entry.name)
			.sort((a, b) => {
				// Simple version sorting - you might want to enhance this for semantic versioning
				return a.localeCompare(b);
			});

		if (versions.length === 0) {
			return {
				versions: [],
				navMain: []
			};
		}

		// Get documents for the first version (default)
		const defaultVersion = versions[0];
		const versionPath = path.join(docsPath, defaultVersion);
		const allDocuments = await scanDirectory(versionPath, defaultVersion);

		// Group documents by category
		const categoriesMap = new Map<string, DocumentMetadata[]>();

		for (const doc of allDocuments) {
			const category = doc.category || 'General';
			if (!categoriesMap.has(category)) {
				categoriesMap.set(category, []);
			}
			categoriesMap.get(category)!.push(doc);
		}

		// Convert to navigation structure
		const navMain: NavigationItem[] = Array.from(categoriesMap.entries())
			.map(([category, documents]) => ({
				title: category,
				url: documents.find(doc => doc.path.endsWith('main.md') || doc.path.endsWith('main.mdx'))?.url || '#',
				items: documents
					.filter(doc => !doc.path.endsWith('main.md') && !doc.path.endsWith('main.mdx'))
					.map(doc => ({
						title: doc.title,
						url: doc.url
					}))
					.sort((a, b) => a.title.localeCompare(b.title))
			}))
			.sort((a, b) => a.title.localeCompare(b.title));

		return {
			versions,
			navMain
		};
	} catch (error) {
		console.error('Error scanning documentation directory:', error);
		return {
			versions: [],
			navMain: []
		};
	}
}

export async function getDocumentContent(filePath: string): Promise<string> {
	try {
		return await fs.readFile(filePath, 'utf-8');
	} catch (error) {
		console.error('Error reading document:', error);
		return '';
	}
}
