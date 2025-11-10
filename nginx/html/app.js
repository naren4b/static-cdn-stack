const MINIO_ENDPOINT = window.location.origin;
// TODO: Update this bucket name to match your MinIO bucket in .env
const BUCKET_NAME = 'your-bucket-name';

// Format bytes to human readable
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString();
}

// Fetch version folders from MinIO
async function fetchFiles() {
    try {
        // Fetch version folders from root
        const versionsUrl = `/s3-api/${BUCKET_NAME}/?list-type=2&delimiter=/`;
        const versionsResponse = await fetch(versionsUrl);

        if (!versionsResponse.ok) {
            throw new Error(`HTTP error! status: ${versionsResponse.status}`);
        }

        const versionsXmlText = await versionsResponse.text();
        const versionsParser = new DOMParser();
        const versionsXmlDoc = versionsParser.parseFromString(versionsXmlText, "text/xml");

        // Parse version folders (CommonPrefixes)
        const commonPrefixes = versionsXmlDoc.getElementsByTagName('CommonPrefixes');
        const versions = [];

        for (let i = 0; i < commonPrefixes.length; i++) {
            const prefix = commonPrefixes[i].getElementsByTagName('Prefix')[0].textContent;
            if (prefix.match(/^v[^/]+\/$/)) {
                const versionName = prefix.replace('/', '');

                // Fetch files in this version folder to get metadata
                const versionUrl = `/s3-api/${BUCKET_NAME}/?list-type=2&prefix=${prefix}`;
                const versionResponse = await fetch(versionUrl);
                const versionXmlText = await versionResponse.text();
                const versionXmlDoc = versionsParser.parseFromString(versionXmlText, "text/xml");
                const versionContents = versionXmlDoc.getElementsByTagName('Contents');

                let totalSize = 0;
                let latestDate = null;

                for (let j = 0; j < versionContents.length; j++) {
                    const size = parseInt(versionContents[j].getElementsByTagName('Size')[0].textContent);
                    const lastModified = versionContents[j].getElementsByTagName('LastModified')[0].textContent;
                    totalSize += size;

                    const currentDate = new Date(lastModified);
                    if (!latestDate || currentDate > latestDate) {
                        latestDate = currentDate;
                    }
                }

                versions.push({
                    name: versionName,
                    type: 'version',
                    path: prefix,
                    size: totalSize,
                    lastModified: latestDate ? latestDate.toISOString() : new Date().toISOString()
                });
            }
        }

        displayFiles(versions);

    } catch (error) {
        console.error('Error fetching files:', error);
        document.getElementById('loading').style.display = 'none';
        document.getElementById('error').style.display = 'block';
        document.getElementById('error').textContent =
            'Error loading files. Unable to fetch file list from server.';
    }
}

function displayFiles(items) {
    const fileList = document.getElementById('fileList');
    const loading = document.getElementById('loading');
    const table = document.getElementById('fileTable');
    const uploadInfo = document.getElementById('uploadInfo');
    const uploadLink = document.getElementById('uploadLink');

    loading.style.display = 'none';

    // Set upload link URL
    const protocol = window.location.protocol;
    const hostname = window.location.hostname;
    uploadLink.href = `${protocol}//${hostname}:9001/browser/${BUCKET_NAME}/`;

    // Always show the table and upload info
    table.style.display = 'table';
    uploadInfo.style.display = 'block';

    if (items.length === 0) {
        // Show empty table message
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="5" style="text-align: center; padding: 40px; color: #999;">
                <p style="font-size: 1.2em; margin-bottom: 10px;">📦 No versions available</p>
                <p>Upload version folders to <strong>${BUCKET_NAME}/</strong> in MinIO</p>
            </td>
        `;
        fileList.appendChild(row);
        return;
    }

    // Sort versions alphabetically (newest first)
    items.sort((a, b) => b.name.localeCompare(a.name));

    // Display versions
    items.forEach(version => {
        const row = document.createElement('tr');
        const viewUrl = `/${version.name}/index.html`;
        const downloadUrl = `/assets/Hosting Static_webhelp_${version.name}.zip`;

        row.innerHTML = `
            <td><strong>${version.name}</strong></td>
            <td>${formatDate(version.lastModified)}</td>
            <td class="file-size">${formatBytes(version.size)}</td>
            <td><a href="${downloadUrl}" class="download-btn" download>Download ZIP</a></td>
            <td><a href="${viewUrl}" class="view-btn" target="_blank">View Docs</a></td>
        `;

        fileList.appendChild(row);
    });
}

// Load files on page load
document.addEventListener('DOMContentLoaded', function () {
    fetchFiles();
});
