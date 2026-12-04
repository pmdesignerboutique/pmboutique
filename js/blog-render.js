/* PM Designer Boutique - Blog page renderer.
   Shared by admin.html (to generate static pages) and public blog pages. */
(function (root) {
  'use strict';

  var SITE = 'https://pmdesignerboutique.in';

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function attr(value) {
    return esc(value);
  }

  function absolute(path) {
    if (!path) return SITE + '/';
    if (/^(https?:\/\/|blob:|data:)/i.test(path)) return path;
    if (path.charAt(0) === '/') return SITE + path;
    return SITE + '/' + String(path).replace(/^(\.\.\/|\.\/)+/, '');
  }

  /* Convert a repo-relative asset path (which may already carry ../ prefixes
     from a generated page) into a clean absolute site URL. */
  function publicUrl(path) {
    return absolute(path);
  }

  function asset(base, path) {
    if (!path) return '';
    if (/^(https?:|\/\/|\/|data:|blob:)/i.test(path)) return path;
    return (base || '') + path;
  }

  /* Version blog image URLs so a replaced image or a bad cached response
     cannot keep serving the old content to a returning visitor. */
  function versionOf(post) {
    var value = post && (post.updatedAt || post.publishedAt || post.createdAt);
    var time = value ? new Date(value).getTime() : 0;
    return time ? String(time) : '';
  }

  function cacheBust(path, version) {
    if (!path || /^(data:|blob:)/i.test(path)) return path;
    var token = String(version || '').replace(/[^0-9A-Za-z_-]/g, '').slice(0, 20);
    if (!token) return path;
    return path + (path.indexOf('?') === -1 ? '?' : '&') + 'v=' + token;
  }

  function siteLink(base, path) {
    return (base || '') + path;
  }

  function isoDate(value) {
    var d = value ? new Date(value) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return d.toISOString();
  }

  function prettyDate(value) {
    if (!value) return '';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function slugUrl(slug) {
    return SITE + '/blog/' + slug + '/';
  }

  /* Allow-list sanitiser. Keeps bogus markup out of generated static pages. */
  function sanitizeHtml(html) {
    if (!html) return '';
    if (typeof DOMParser === 'undefined') return String(html);
    var parsed = new DOMParser().parseFromString('<div id="pm-root">' + html + '</div>', 'text/html');
    var source = parsed.getElementById('pm-root');
    var out = parsed.createElement('div');
    var allowed = {
      p: 1, br: 1, h2: 1, h3: 1, h4: 1, strong: 1, b: 1, em: 1, i: 1, u: 1,
      ul: 1, ol: 1, li: 1, a: 1, img: 1, blockquote: 1, figure: 1, figcaption: 1,
      span: 1, div: 1
    };
    var blocked = { script: 1, style: 1, iframe: 1, object: 1, embed: 1, svg: 1, link: 1, meta: 1, form: 1, input: 1 };

    function walk(node, target) {
      var nodes = Array.prototype.slice.call(node.childNodes || []);
      for (var i = 0; i < nodes.length; i++) {
        var child = nodes[i];
        if (child.nodeType === 3) {
          target.appendChild(parsed.createTextNode(child.nodeValue || ''));
          continue;
        }
        if (child.nodeType !== 1) continue;
        var tag = child.tagName.toLowerCase();
        if (blocked[tag]) continue;
        if (!allowed[tag]) {
          walk(child, target);
          continue;
        }
        var el = parsed.createElement(tag);
        if (tag === 'a') {
          var href = child.getAttribute('href') || '';
          if (/^(https?:\/\/|mailto:)/i.test(href)) {
            el.setAttribute('href', href);
            el.setAttribute('target', '_blank');
            el.setAttribute('rel', 'noopener noreferrer');
          }
        }
        if (tag === 'img') {
          var src = child.getAttribute('src') || '';
          var srcOk = /^blob:/i.test(src) ||
            (/^https?:\/\//i.test(src)
              ? /^https:\/\/pmdesignerboutique\.in\/images\/blog\//i.test(src)
              : /(^|\/)images\/blog\//.test(src));
          if (!srcOk) continue;
          el.setAttribute('src', src);
          el.setAttribute('alt', child.getAttribute('alt') || '');
          el.setAttribute('loading', 'lazy');
        }
        walk(child, el);
        target.appendChild(el);
      }
    }

    walk(source, out);
    return out.innerHTML;
  }

  function safeContent(html) {
    return sanitizeHtml(html);
  }

  function siteHeader(base) {
    return '' +
      '<div class="preloader" id="preloader">' +
        '<div class="preloader-inner">' +
          '<img src="' + attr(asset(base, 'images/logo-preloader.png')) + '" alt="PM" class="preloader-logo-img">' +
          '<div class="preloader-line"><div class="preloader-line-fill"></div></div>' +
        '</div>' +
      '</div>' +
      '<header class="header" id="header">' +
        '<nav class="nav" id="nav">' +
          '<div class="nav-inner">' +
            '<a href="' + attr(siteLink(base, 'index.html')) + '" class="logo">' +
              '<img src="' + attr(asset(base, 'images/logo-nav.png')) + '" alt="PM Designer Boutique" class="logo-img">' +
            '</a>' +
            '<ul class="nav-links" id="navLinks">' +
              '<li><a href="' + attr(siteLink(base, 'index.html')) + '" class="nav-link">Home</a></li>' +
              '<li><a href="' + attr(siteLink(base, 'about.html')) + '" class="nav-link">About</a></li>' +
              '<li class="nav-item-dropdown">' +
                '<span class="nav-link dropdown-trigger">Collections <i class="fas fa-chevron-down"></i></span>' +
                '<div class="dropdown-menu">' +
                  '<a href="' + attr(siteLink(base, 'womens.html')) + '">Womens</a>' +
                  '<a href="' + attr(siteLink(base, 'mens.html')) + '">Mens</a>' +
                  '<a href="' + attr(siteLink(base, 'kids.html')) + '">Kids</a>' +
                '</div>' +
              '</li>' +
              '<li><a href="' + attr(siteLink(base, 'gallery.html')) + '" class="nav-link">Gallery</a></li>' +
              '<li><a href="' + attr(siteLink(base, 'blog/index.html')) + '" class="nav-link blog-active">Blog</a></li>' +
            '</ul>' +
            '<a href="' + attr(siteLink(base, 'contact.html')) + '" class="nav-cta">Contact</a>' +
            '<button class="nav-toggle" id="navToggle" aria-label="Toggle menu" aria-expanded="false">' +
              '<span></span><span></span><span></span>' +
            '</button>' +
          '</div>' +
        '</nav>' +
        '<div class="mobile-menu" id="mobileMenu">' +
          '<div class="mobile-menu-inner">' +
            '<ul class="mobile-links">' +
              '<li><a href="' + attr(siteLink(base, 'index.html')) + '" class="mobile-link">Home</a></li>' +
              '<li><a href="' + attr(siteLink(base, 'about.html')) + '" class="mobile-link">About</a></li>' +
              '<li>' +
                '<span class="mobile-link mobile-dropdown-trigger">Collections <i class="fas fa-chevron-down"></i></span>' +
                '<div class="mobile-dropdown-content">' +
                  '<div class="mobile-dropdown-links">' +
                    '<a href="' + attr(siteLink(base, 'womens.html')) + '">Womens</a>' +
                    '<a href="' + attr(siteLink(base, 'mens.html')) + '">Mens</a>' +
                    '<a href="' + attr(siteLink(base, 'kids.html')) + '">Kids</a>' +
                  '</div>' +
                '</div>' +
              '</li>' +
              '<li><a href="' + attr(siteLink(base, 'gallery.html')) + '" class="mobile-link">Gallery</a></li>' +
              '<li><a href="' + attr(siteLink(base, 'blog/index.html')) + '" class="mobile-link">Blog</a></li>' +
              '<li><a href="' + attr(siteLink(base, 'contact.html')) + '" class="mobile-link">Contact</a></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</header>';
  }

  function siteFooter(base) {
    var wa = 'https://wa.me/918520910746?text=Hi%20PM%20Designer%20Boutique!%20I%20am%20looking%20for%20a%20custom%20blouse%20design.%20I%20would%20like%20to%20know%20more%20about%20your%20services.%20Can%20you%20help%20me%3F';
    return '' +
      '<footer class="footer">' +
        '<div class="container">' +
          '<div class="footer-grid">' +
            '<div class="footer-brand">' +
              '<a href="' + attr(siteLink(base, 'index.html')) + '" class="logo"><span class="logo-mark">PM</span><span class="logo-text">Designer Boutique</span></a>' +
              '<p>Where Elegance Meets Craftsmanship. Creating timeless fashion that celebrates every woman.</p>' +
              '<div class="footer-socials">' +
                '<a href="https://www.instagram.com/pmdesigner_boutique" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><i class="fab fa-instagram"></i></a>' +
                '<a href="https://www.youtube.com/@PMDesignerBoutique" aria-label="YouTube" target="_blank" rel="noopener noreferrer"><i class="fab fa-youtube"></i></a>' +
                '<a href="' + attr(wa) + '" aria-label="WhatsApp" target="_blank" rel="noopener noreferrer"><i class="fab fa-whatsapp"></i></a>' +
              '</div>' +
            '</div>' +
            '<div class="footer-col">' +
              '<h3>Quick Links</h3>' +
              '<ul>' +
                '<li><a href="' + attr(siteLink(base, 'index.html')) + '">Home</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'about.html')) + '">About Us</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'gallery.html')) + '">Gallery</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'blog/index.html')) + '">Blog</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'contact.html')) + '">Contact</a></li>' +
              '</ul>' +
            '</div>' +
            '<div class="footer-col">' +
              '<h3>Collections</h3>' +
              '<ul>' +
                '<li><a href="' + attr(siteLink(base, 'womens.html')) + '">Womens</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'mens.html')) + '">Mens</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'kids.html')) + '">Kids</a></li>' +
              '</ul>' +
            '</div>' +
            '<div class="footer-col">' +
              '<h3>Services</h3>' +
              '<ul>' +
                '<li><a href="' + attr(siteLink(base, 'contact.html')) + '">Blouse Stitching</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'contact.html')) + '">Maggam Work</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'contact.html')) + '">Aari Work</a></li>' +
                '<li><a href="' + attr(siteLink(base, 'contact.html')) + '">Embroidery</a></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="footer-bottom"><p>&copy; 2026 PM Designer Boutique. All rights reserved.</p></div>' +
        '</div>' +
      '</footer>' +
      '<a href="' + attr(wa) + '" class="wa-float" target="_blank" rel="noopener noreferrer" aria-label="Chat with PM Designer Boutique on WhatsApp"><i class="fab fa-whatsapp"></i></a>' +
      '<button class="btt visible" id="btt" aria-label="Back to top"><i class="fas fa-arrow-up"></i></button>';
  }

  function documentHtml(options) {
    var o = options || {};
    var base = o.base || '';
    var canonical = o.canonical || SITE + '/';
    var image = o.image ? absolute(o.image) : SITE + '/images/logo.png';
    var jsonLd = o.jsonLd ? '<script type="application/ld+json">' + JSON.stringify(o.jsonLd).replace(/</g, '\\u003c') + '</script>' : '';
    return '' +
      '<!DOCTYPE html>\n' +
      '<html lang="en">\n' +
      '<head>\n' +
        '<meta charset="UTF-8">\n' +
        '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
        '<title>' + esc(o.title || 'PM Designer Boutique') + '</title>\n' +
        '<meta name="description" content="' + attr(o.description || '') + '">\n' +
        '<link rel="canonical" href="' + attr(canonical) + '">\n' +
        '<meta property="og:type" content="' + attr(o.ogType || 'website') + '">\n' +
        '<meta property="og:site_name" content="PM Designer Boutique">\n' +
        '<meta property="og:title" content="' + attr(o.title || '') + '">\n' +
        '<meta property="og:description" content="' + attr(o.description || '') + '">\n' +
        '<meta property="og:url" content="' + attr(canonical) + '">\n' +
        '<meta property="og:image" content="' + attr(image) + '">\n' +
        '<meta name="twitter:card" content="summary_large_image">\n' +
        '<meta name="twitter:title" content="' + attr(o.title || '') + '">\n' +
        '<meta name="twitter:description" content="' + attr(o.description || '') + '">\n' +
        '<meta name="twitter:image" content="' + attr(image) + '">\n' +
        '<link rel="icon" type="image/png" href="' + attr(asset(base, 'images/favicon.png')) + '">\n' +
        '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
        '<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">\n' +
        '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" media="print" onload="this.media=\'all\'">\n' +
        '<link rel="stylesheet" href="' + attr(asset(base, 'css/styles.min.css?v=14')) + '">\n' +
        '<link rel="stylesheet" href="' + attr(asset(base, 'css/blog.css?v=3')) + '">\n' +
        '<script src="' + attr(asset(base, 'js/head-integrations.js')) + '" defer></script>\n' +
        jsonLd + '\n' +
      '</head>\n' +
      '<body' + (o.bodyClass ? ' class="' + attr(o.bodyClass) + '"' : '') + '>' +
        '<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-MNNKVS2X" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>' +
        siteHeader(base) +
        (o.body || '') +
        siteFooter(base) +
        '<script src="' + attr(asset(base, 'js/scripts.min.js?v=20260717')) + '"></script>\n' +
        (o.scripts || '') +
        '<script src="' + attr(asset(base, 'js/blog-render.js?v=1')) + '"></script>\n' +
        '<script src="' + attr(asset(base, 'js/blog.js?v=2')) + '"></script>\n' +
        '<script src="' + attr(asset(base, 'js/body-integrations.js')) + '"></script>\n' +
        '<script src="' + attr(asset(base, 'js/footer-integrations.js')) + '"></script>\n' +
      '</body>\n' +
      '</html>\n';
  }

  function listingCard(post, base, compact) {
    if (!post || !post.slug) return '';
    var href = siteLink(base, 'blog/' + encodeURIComponent(post.slug) + '/');
    var image = post.featuredImage ? cacheBust(asset(base, post.featuredImage), versionOf(post)) : asset(base, 'images/collection-blouse.jpg');
    var alt = post.featuredImageAlt || post.title || 'PM Designer Boutique blog';
    var date = post.publishedAt || post.createdAt;
    return '' +
      '<article class="blog-card' + (compact ? ' blog-card--compact' : '') + '" data-category="' + attr(post.category || 'General') + '">' +
        '<a class="blog-card-media" href="' + attr(href) + '" aria-label="Read ' + attr(post.title) + '">' +
          '<img src="' + attr(image) + '" alt="' + attr(alt) + '" loading="lazy" onerror="this.style.background=\'#F5F0EB\';this.alt=\'PM Designer Boutique\'">' +
          (post.category ? '<span class="blog-card-badge">' + esc(post.category) + '</span>' : '') +
        '</a>' +
        '<div class="blog-card-body">' +
          '<div class="blog-card-meta"><time datetime="' + attr(isoDate(date)) + '">' + esc(prettyDate(date)) + '</time>' +
            (post.author ? '<span class="blog-card-author">by ' + esc(post.author) + '</span>' : '') + '</div>' +
          '<h3 class="blog-card-title"><a href="' + attr(href) + '">' + esc(post.title) + '</a></h3>' +
          (post.excerpt ? '<p class="blog-card-excerpt">' + esc(post.excerpt) + '</p>' : '') +
          '<a class="blog-card-link" href="' + attr(href) + '">Read More <i class="fas fa-arrow-right"></i></a>' +
        '</div>' +
      '</article>';
  }

  function buildBlogListingHtml(posts, options) {
    var o = options || {};
    var base = o.base || '';
    var list = (posts || []).filter(function (p) { return p && p.status !== 'draft' && p.slug; });
    list.sort(function (a, b) {
      return new Date(b.publishedAt || b.createdAt || 0) - new Date(a.publishedAt || a.createdAt || 0);
    });
    var categories = [];
    list.forEach(function (p) {
      var c = p.category || 'General';
      if (categories.indexOf(c) === -1) categories.push(c);
    });
    var filterHtml = categories.length > 1 ?
      '<div class="blog-filters" role="group" aria-label="Filter blog posts">' +
        '<button type="button" class="blog-filter-btn is-active" data-blog-filter="all">All Stories</button>' +
        categories.map(function (c, i) {
          return '<button type="button" class="blog-filter-btn" data-blog-filter="' + attr(c) + '">' + esc(c) + '</button>';
        }).join('') +
      '</div>' : '';

    var cards = list.map(function (p, i) {
      return listingCard(p, base).replace('class="blog-card"', 'class="blog-card' + (i >= 6 ? ' blog-card--extra is-hidden' : '') + '"');
    }).join('');
    var loadMore = list.length > 6 ?
      '<div class="blog-load-more-wrap"><button type="button" class="blog-load-more" id="blogLoadMore">Load More Stories <i class="fas fa-chevron-down"></i></button></div>' : '';
    var empty = list.length ? '' :
      '<div class="blog-empty"><i class="fas fa-feather-pointed"></i><h3>Stories are on their way</h3>' +
      '<p>Our atelier journal is being prepared. Check back soon for blouse design inspiration, styling notes and bridal stories.</p>' +
      '<a class="btn btn-outline" href="' + attr(siteLink(base, 'contact.html')) + '">Talk to our designer</a></div>';

    var body = '' +
      '<main class="blog-site">' +
        '<section class="blog-hero blog-hero--listing">' +
          '<div class="container">' +
            '<p class="blog-eyebrow">The Atelier Journal</p>' +
            '<h1>Stories &amp; Style Notes</h1>' +
            '<p class="blog-hero-sub">Design inspiration, blouse ideas and behind-the-seams notes from PM Designer Boutique.</p>' +
          '</div>' +
        '</section>' +
        '<section class="blog-list-section">' +
          '<div class="container">' +
            '<div class="blog-list-head">' +
              '<div><p class="blog-eyebrow">Latest Reads</p><h2>From our journal</h2></div>' +
              '<span class="blog-count">' + list.length + ' ' + (list.length === 1 ? 'story' : 'stories') + '</span>' +
            '</div>' +
            filterHtml +
            '<div class="blog-grid" id="blogGrid" data-blog-total="' + list.length + '">' + cards + '</div>' +
            empty +
            loadMore +
          '</div>' +
        '</section>' +
      '</main>';

    var jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'PM Designer Boutique Blog',
      url: SITE + '/blog/',
      itemListElement: list.map(function (p, i) {
        return { '@type': 'ListItem', position: i + 1, name: p.title, url: slugUrl(p.slug) };
      })
    };

    return documentHtml({
      base: base,
      title: 'Blog | PM Designer Boutique',
      description: 'Blouse design inspiration, bridal styling notes and fashion stories from PM Designer Boutique.',
      canonical: SITE + '/blog/',
      image: list[0] && list[0].featuredImage
        ? cacheBust(asset(base, list[0].featuredImage), versionOf(list[0]))
        : asset(base, 'images/collection-blouse.jpg'),
      jsonLd: jsonLd,
      body: body
    });
  }

  function relatedPosts(post, allPosts, limit) {
    var n = limit || 3;
    var others = (allPosts || []).filter(function (p) { return p && p.slug && p.slug !== post.slug && p.status !== 'draft'; });
    var same = others.filter(function (p) { return (p.category || 'General') === (post.category || 'General'); });
    var rest = others.filter(function (p) { return (p.category || 'General') !== (post.category || 'General'); });
    return same.concat(rest).slice(0, n);
  }

  function buildBlogArticleHtml(post, allPosts, options) {
    if (!post || !post.slug) return '';
    var o = options || {};
    var base = o.base || '';
    var canonical = slugUrl(post.slug);
    var published = post.publishedAt || post.createdAt;
    var modified = post.updatedAt || published;
    var content = safeContent(post.content || '');
    var version = versionOf(post);
    content = content.replace(/(<img\b[^>]*\bsrc=")((?:\.\.\/)*images\/blog\/[^"]+)"/gi, function (m, pre, src) {
      var resolved = base + src.replace(/^(\.\.\/)+/, '');
      return pre + cacheBust(resolved, version) + '"';
    });
    var featured = post.featuredImage || '';
    var featuredAlt = post.featuredImageAlt || post.title;
    var gallery = (post.images || []).filter(function (img) { return img && img.src; });
    var related = relatedPosts(post, allPosts, 3);
    var shareTitle = encodeURIComponent(post.title || 'PM Designer Boutique');
    var shareUrl = encodeURIComponent(canonical);

    var galleryHtml = gallery.length ?
      '<section class="blog-gallery">' +
        '<p class="blog-eyebrow">Lookbook</p><h2>More from this story</h2>' +
        '<div class="blog-gallery-grid">' +
          gallery.map(function (img) {
            return '<figure class="blog-gallery-item"><img src="' + attr(cacheBust(asset(base, img.src), version)) + '" alt="' + attr(img.alt || post.title) + '" loading="lazy">' +
              (img.caption ? '<figcaption>' + esc(img.caption) + '</figcaption>' : '') + '</figure>';
          }).join('') +
        '</div>' +
      '</section>' : '';

    var relatedHtml = related.length ?
      '<section class="blog-related">' +
        '<div class="container">' +
          '<p class="blog-eyebrow">Keep Reading</p><h2>Related stories</h2>' +
          '<div class="blog-grid blog-grid--related">' +
            related.map(function (p) { return listingCard(p, base, true); }).join('') +
          '</div>' +
        '</div>' +
      '</section>' : '';

    var body = '' +
      '<main class="blog-site">' +
        '<article class="blog-article">' +
          '<header class="blog-article-header">' +
            '<div class="container">' +
              '<a class="blog-back" href="' + attr(siteLink(base, 'blog/index.html')) + '"><i class="fas fa-arrow-left"></i> All stories</a>' +
              '<p class="blog-eyebrow">' + esc(post.category || 'Atelier Journal') + '</p>' +
              '<h1>' + esc(post.title) + '</h1>' +
              (post.excerpt ? '<p class="blog-article-deck">' + esc(post.excerpt) + '</p>' : '') +
              '<div class="blog-article-meta">' +
                '<span><i class="far fa-calendar"></i> <time datetime="' + attr(isoDate(published)) + '">' + esc(prettyDate(published)) + '</time></span>' +
                (post.author ? '<span><i class="far fa-user"></i> ' + esc(post.author) + '</span>' : '') +
                '<span><i class="far fa-clock"></i> ' + Math.max(1, Math.ceil((post.content || '').replace(/<[^>]*>/g, ' ').split(/\s+/).length / 200)) + ' min read</span>' +
              '</div>' +
            '</div>' +
          '</header>' +
          (featured ? '<div class="container"><figure class="blog-article-feature"><img src="' + attr(cacheBust(asset(base, featured), version)) + '" alt="' + attr(featuredAlt) + '" fetchpriority="high"><figcaption>' + esc(post.focusKeyword || post.category || 'PM Designer Boutique') + '</figcaption></figure></div>' : '') +
          '<div class="container">' +
            '<div class="blog-article-layout">' +
              '<div class="blog-article-content">' + content + '</div>' +
              '<aside class="blog-share" aria-label="Share this story">' +
                '<p>Share</p>' +
                '<a href="https://wa.me/?text=' + shareTitle + '%20' + shareUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp"><i class="fab fa-whatsapp"></i></a>' +
                '<a href="https://www.facebook.com/sharer/sharer.php?u=' + shareUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook"><i class="fab fa-facebook-f"></i></a>' +
                '<a href="https://twitter.com/intent/tweet?text=' + shareTitle + '&url=' + shareUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Share on X"><i class="fab fa-x-twitter"></i></a>' +
                '<button type="button" class="blog-copy-link" data-copy-link="' + attr(canonical) + '" aria-label="Copy link"><i class="fas fa-link"></i></button>' +
              '</aside>' +
            '</div>' +
            galleryHtml +
            '<section class="blog-cta">' +
              '<div class="blog-cta-inner">' +
                '<p class="blog-eyebrow">Your design, your story</p>' +
                '<h2>Ready to create something beautiful?</h2>' +
                '<p>Book a blouse-design consultation with our designer and let us bring your vision to life.</p>' +
                '<div class="blog-cta-actions">' +
                  '<a class="btn btn-primary" href="' + attr(siteLink(base, 'contact.html')) + '">Book a Consultation</a>' +
                  '<a class="btn btn-outline btn-outline-light" href="https://wa.me/918520910746?text=Hi%20PM%20Designer%20Boutique!%20I%20would%20like%20to%20book%20a%20blouse%20design%20consultation." target="_blank" rel="noopener noreferrer"><i class="fab fa-whatsapp"></i> Chat on WhatsApp</a>' +
                '</div>' +
              '</div>' +
            '</section>' +
          '</div>' +
        '</article>' +
        relatedHtml +
      '</main>';

    var imageUrls = [];
    if (featured) imageUrls.push(absolute(asset(base, featured)));
    gallery.forEach(function (img) { imageUrls.push(absolute(asset(base, img.src))); });

    var jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.seoDescription || post.excerpt || '',
      url: canonical,
      image: imageUrls.length ? imageUrls : [SITE + '/images/logo.png'],
      datePublished: isoDate(published),
      dateModified: isoDate(modified),
      author: { '@type': 'Person', name: post.author || 'PM Designer Boutique' },
      publisher: {
        '@type': 'Organization',
        name: 'PM Designer Boutique',
        logo: { '@type': 'ImageObject', url: SITE + '/images/logo.png' }
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      keywords: post.focusKeyword || post.category || '',
      articleSection: post.category || 'Atelier Journal'
    };

    return documentHtml({
      base: base,
      title: post.seoTitle || post.title + ' | PM Designer Boutique',
      description: post.seoDescription || post.excerpt || '',
      canonical: canonical,
      ogType: 'article',
      image: cacheBust(asset(base, featured || (gallery[0] && gallery[0].src) || 'images/collection-blouse.jpg'), version),
      jsonLd: jsonLd,
      body: body,
      bodyClass: 'blog-article-page'
    });
  }

  function buildSitemapEntries(posts, indent) {
    var pad = indent || '  ';
    var list = (posts || []).filter(function (p) { return p && p.status !== 'draft' && p.slug; });
    var latest = '';
    list.forEach(function (p) {
      var d = p.updatedAt || p.publishedAt || p.createdAt || '';
      if (d > latest) latest = d;
    });
    var entry = function (loc, mod, freq, priority) {
      return pad + '<url>\n' +
        pad + '  <loc>' + esc(loc) + '</loc>\n' +
        pad + '  <lastmod>' + esc(isoDate(mod)) + '</lastmod>\n' +
        pad + '  <changefreq>' + freq + '</changefreq>\n' +
        pad + '  <priority>' + priority + '</priority>\n' +
        pad + '</url>\n';
    };
    var out = entry(SITE + '/blog/', latest || new Date().toISOString(), 'daily', '0.80');
    list.forEach(function (p) {
      out += entry(slugUrl(p.slug), p.updatedAt || p.publishedAt || p.createdAt, 'weekly', '0.70');
    });
    return out;
  }

  var api = {
    SITE: SITE,
    esc: esc,
    attr: attr,
    absolute: absolute,
    asset: asset,
    siteLink: siteLink,
    isoDate: isoDate,
    prettyDate: prettyDate,
    slugUrl: slugUrl,
    sanitizeHtml: sanitizeHtml,
    listingCard: listingCard,
    buildBlogListingHtml: buildBlogListingHtml,
    buildBlogArticleHtml: buildBlogArticleHtml,
    buildSitemapEntries: buildSitemapEntries
  };

  root.PMBlogRender = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
