document.addEventListener('DOMContentLoaded', function() {
    /* drop-in replacement for fitvids.js */
    const mediaElements = document.querySelectorAll('iframe, video');
    if (mediaElements.length > 0) {
        mediaElements.forEach(el => {
            if (el.height && el.width) {  /* Only process if dimensions exist */
                const ratio = el.height / el.width * 100;
                const wrapper = document.createElement('div');
                wrapper.style.position = 'relative';
                wrapper.style.width = '100%';
                wrapper.style.paddingTop = `${ratio}%`;
                el.style.position = 'absolute';
                el.style.top = '0';
                el.style.left = '0';
                el.style.width = '100%';
                el.style.height = '100%';
                el.parentNode.insertBefore(wrapper, el);
                wrapper.appendChild(el);
            }
        });
    }

    /* Add copy button to all highlight/codehilite blocks */
    const codeBlocks = document.querySelectorAll('.codehilite pre');
    if (codeBlocks.length > 0) {
        codeBlocks.forEach(function(codeBlock) {
            try {
                /* Create the copy button */
                const copyDiv = document.createElement('div');
                copyDiv.className = 'copy-button';
                copyDiv.textContent = 'Copy';
                
                /* Position the div */
                codeBlock.style.position = 'relative';
                copyDiv.style.position = 'absolute';
                copyDiv.style.right = '0';
                copyDiv.style.top = '0';
                copyDiv.style.cursor = 'pointer';
                
                /* Add click handler */
                copyDiv.addEventListener('click', function() {
                    try {
                        /* Get text content directly from pre element if no code element exists */
                        const codeElement = codeBlock.querySelector('code');
                        const textToCopy = codeElement ? codeElement.textContent : codeBlock.textContent;
                        
                        navigator.clipboard.writeText(textToCopy).then(function() {
                            copyDiv.textContent = 'Copied!';
                            setTimeout(function() {
                                copyDiv.textContent = 'Copy';
                            }, 2000);
                        }).catch(function(err) {
                            console.error('Failed to copy text: ', err);
                            copyDiv.textContent = 'Error!';
                            setTimeout(function() {
                                copyDiv.textContent = 'Copy';
                            }, 2000);
                        });
                    } catch (err) {
                        console.error('Error in copy button click handler:', err);
                    }
                });
                
                /* Add div to the code block */
                codeBlock.appendChild(copyDiv);
            } catch (err) {
                console.error('Error setting up copy button:', err);
            }
        });
    }
});

document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.defaultPrevented || event.repeat || event.isComposing ||
        event.ctrlKey || event.metaKey || event.altKey || event.target.isContentEditable ||
        event.target.closest('input, textarea, select, [role="textbox"], [role="dialog"]')) return;
    const search = document.querySelector('a.nav-search');
    if (!search) return;
    event.preventDefault();
    const input = document.querySelector('#search-input');
    if (input) input.focus();
    else window.location.assign(search.href);
});

const readingBar = document.querySelector('.progress-bar');
const readingBody = document.querySelector('article.post .post-content');
if (readingBar && readingBody) {
    const updateProgress = () => {
        const {top, height} = readingBody.getBoundingClientRect();
        const distance = height - window.innerHeight;
        const fraction = distance > 0 ? Math.max(0, Math.min(1, -top / distance)) : 0;
        readingBar.style.transform = 'scaleX(' + fraction + ')';
    };
    window.addEventListener('scroll', updateProgress, {passive: true});
    window.addEventListener('resize', updateProgress);
    new ResizeObserver(updateProgress).observe(readingBody);
    updateProgress();
}

// Keep authored tables of contents and the original heading anchors intact.
function addArticleContents(body) {
    if (body.querySelector('.toc, nav[aria-label="Contents"]')) return;
    const headings = [...body.querySelectorAll(':scope > :is(h2,h3)[id]')];
    if (headings.length < 4) return;
    const details = document.createElement('details');
    details.className = 'article-toc';
    const summary = document.createElement('summary');
    summary.textContent = 'On this page';
    const list = document.createElement('ol');
    const hasSections = headings.some(h => h.tagName === 'H2');
    for (const heading of headings) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const label = heading.cloneNode(true);
        label.querySelector('.headerlink')?.remove();
        link.textContent = label.textContent.trim();
        link.href = '#' + encodeURIComponent(heading.id);
        if (hasSections && heading.tagName === 'H3') item.className = 'subheading';
        item.append(link);
        list.append(item);
    }
    details.append(summary, list);
    headings[0].before(details);
}
document.querySelectorAll('.article-body').forEach(addArticleContents);
