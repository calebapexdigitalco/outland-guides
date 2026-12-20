"""Write search metadata and a sitemap. Pass --updated with the slugs whose content changed."""
import argparse
from datetime import date
from pathlib import Path
from html import escape
import json,re
from xml.etree.ElementTree import Element, SubElement, ElementTree, indent, parse, register_namespace

ROOT=Path(__file__).resolve().parents[1]/'outputs'
SITE='https://outlandguides.com'
META={
 'index':('Kilimanjaro, Acatenango & Tanzania Safaris | Outland Guides','Plan a Kilimanjaro climb, an Acatenango hike with views of Fuego, or a private Tanzania safari with local guides and one-on-one help from Outland Guides.'),
 'kilimanjaro':('Kilimanjaro Guided Climbs, Routes & Prices | Outland Guides','Compare six guided Kilimanjaro climbs on Machame, Lemosho and Marangu. See what’s included, where you’ll sleep and what your group will pay.'),
 'volcan-de-fuego':('Acatenango Overnight Hike from Antigua | Outland Guides','Hike Acatenango on a two-day guided trip from Antigua with overnight cabin lodging and views of Volcán de Fuego when conditions allow.'),
 'safari':('Private Tanzania Safaris from Arusha | Outland Guides','Compare 3- and 4-day private safaris from Arusha. Visit Tarangire and Ngorongoro, then choose Lake Manyara or the Serengeti. See prices by group size.'),
 'about':('About Outland Guides | Caleb Bennett & Adam Dimmitt','Meet Caleb Bennett and Adam Dimmitt, the people behind Outland Guides. Learn how local partnerships and personal preparation shape your expedition.'),
 'contact':('Contact Outland Guides | Free Trip Planning Consultation','Talk with Outland Guides about Kilimanjaro, Acatenango or a Tanzania safari. Share your group size and travel plans for a free consultation.'),
 'gear-help':('Kilimanjaro, Acatenango & Safari Packing Lists | Outland Guides','See what to pack for Kilimanjaro, an Acatenango overnight hike or a Tanzania safari. Compare gear to bring, rental options and what your guides provide.'),
 'faq':('Expedition Costs, Booking & Travel FAQs | Outland Guides','Get answers about Outland Guides trips, route choices, preparation, group pricing, insurance and cancellation terms before planning your expedition.'),
 'privacy-terms':('Privacy, Booking Terms & Refund Policy | Outland Guides','Read how Outland Guides handles personal information, local operator responsibilities, deposits, cancellations, refunds and expedition participation.'),
 'account':('My Trips & Account Sign-In | Outland Guides','Sign in to your Outland Guides account to view requested and confirmed trips, messages, preparation details and booking payments.'),
 'payments':('Trip Estimates & Confirmed Booking Payments | Outland Guides','Review your group trip estimate or manage payments for an Outland Guides booking. Dates and payment terms are confirmed before secure Stripe checkout.'),
}

PRIVATE_PAGES = {'account', 'payments'}


def write_sitemap(updated, path=ROOT / 'sitemap.xml'):
    ns = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
    register_namespace('', ns[1:-1])
    previous = {}
    if path.exists():
        for page in parse(path).findall(ns + 'url'):
            previous[page.findtext(ns + 'loc')] = page.findtext(ns + 'lastmod')

    root = Element(ns + 'urlset')
    today = date.today().isoformat()
    for slug in META:
        if slug in PRIVATE_PAGES:
            continue
        url = SITE + ('/' if slug == 'index' else '/' + slug)
        node = SubElement(root, ns + 'url')
        SubElement(node, ns + 'loc').text = url
        SubElement(node, ns + 'lastmod').text = today if slug in updated else previous.get(url) or today
    indent(root)
    ElementTree(root).write(path, encoding='utf-8', xml_declaration=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--updated', nargs='+', default=[], choices=sorted(META.keys() - PRIVATE_PAGES),
                        help='Refresh lastmod for significantly edited pages. Use index for the homepage.')
    updated = set(parser.parse_args().updated)
    for slug,(title,description) in META.items():
        page=ROOT/(slug+'.html');s=page.read_text(encoding='utf-8')
        original = s
        s=re.sub(r'<title>.*?</title>','<title>'+escape(title)+'</title>',s,flags=re.S|re.I)
        s=re.sub(r'<meta\b(?=[^>]*(?:name=["\'](?:description|robots|twitter:[^"\']+)["\']|property=["\']og:[^"\']+["\']))[^>]*>','',s,flags=re.I)
        s=re.sub(r'<link\b(?=[^>]*rel=["\']canonical["\'])[^>]*>','',s,flags=re.I)
        s=s.replace('<link rel="describedby" href="/llms.txt"/>', '')
        s=re.sub(r'<link\b(?=[^>]*rel=["\'](?:icon|shortcut icon|apple-touch-icon)["\'])[^>]*>','',s,flags=re.I)
        s=re.sub(r'<meta\b(?=[^>]*name=["\']theme-color["\'])[^>]*>','',s,flags=re.I)
        s=re.sub(r'<script\b[^>]*id="outland-structured-data"[^>]*>.*?</script>','',s,flags=re.S)
        url=SITE+('/' if slug=='index' else '/'+slug)
        robots='noindex,follow' if slug in PRIVATE_PAGES else 'index,follow,max-image-preview:large'
        image=SITE+('/assets/safari-real/share-safari.jpg' if slug=='safari' else '/assets/share-'+({'kilimanjaro':'kilimanjaro','volcan-de-fuego':'fuego'}.get(slug,'outland'))+'-v1.jpg')
        share_title='Outland Guides | Global summits. Local legends.' if slug=='index' else title
        image_alt='Outland Guides Wildlife Safari in Tanzania, with elephants in the Serengeti' if slug=='safari' else 'Outland Guides — '+({'kilimanjaro':'Your route. Africa’s roof.','volcan-de-fuego':'After dark. Above it all.'}.get(slug,'Global summits. Local legends.'))
        tags='\n<meta name="description" content="'+escape(description,quote=True)+'"/>\n<meta name="robots" content="'+robots+'"/>\n<link rel="canonical" href="'+url+'"/>\n'
        for prop,value in {'og:type':'website','og:locale':'en_US','og:site_name':'Outland Guides','og:title':share_title,'og:description':description,'og:url':url,'og:image':image,'og:image:secure_url':image,'og:image:type':'image/jpeg','og:image:width':'1200','og:image:height':'630','og:image:alt':image_alt}.items():tags+='<meta property="'+prop+'" content="'+escape(value,quote=True)+'"/>\n'
        for name,value in {'twitter:card':'summary_large_image','twitter:title':share_title,'twitter:description':description,'twitter:image':image,'twitter:image:alt':image_alt}.items():tags+='<meta name="'+name+'" content="'+escape(value,quote=True)+'"/>\n'
        tags+='<link rel="icon" href="/favicon.ico?v=arrow-transparent-2" sizes="16x16 32x32 48x48 64x64"/>\n<link rel="icon" type="image/png" sizes="32x32" href="/assets/outland-arrow-32.png?v=transparent-2"/>\n<link rel="icon" type="image/png" sizes="192x192" href="/assets/outland-arrow-192.png?v=transparent-2"/>\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=arrow-1"/>\n<meta name="theme-color" content="#A65B2A"/>\n'
        if slug not in PRIVATE_PAGES:
            tags+='<link rel="describedby" href="/llms.txt"/>\n'
            data={'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':SITE+'/#organization','name':'Outland Guides','url':SITE+'/','logo':SITE+'/assets/outland-guides-text-only.png','email':'info@outlandguides.com','telephone':'+1-765-479-5280','sameAs':['https://www.facebook.com/outlandguides','https://www.instagram.com/outlandguides']},{'@type':'WebSite','@id':SITE+'/#website','name':'Outland Guides','url':SITE+'/','publisher':{'@id':SITE+'/#organization'}},{'@type':'WebPage','@id':url+'#webpage','url':url,'name':title,'description':description,'isPartOf':{'@id':SITE+'/#website'}}]}
            tags+='<script id="outland-structured-data" type="application/ld+json">'+json.dumps(data,ensure_ascii=False,separators=(',',':'))+'</script>\n'
        # Leave the account navigation assets last, as required by sync-account-navigation.py.
        head, body = s.split('</head>', 1)
        head = re.sub(r'\n{3,}', '\n\n', head)
        prefix, nav, suffix = head.partition('<link rel="stylesheet" href="/assets/account-navigation.css')
        s = (prefix.rstrip() + tags + nav + suffix).rstrip() + '\n</head>' + body
        if s != original:
            page.write_text(s, encoding='utf-8', newline='\n')
            updated.add(slug)
    write_sitemap(updated)
    (ROOT/'robots.txt').write_text('User-agent: *\nDisallow: /api/\nAllow: /\n\nSitemap: '+SITE+'/sitemap.xml\n',encoding='utf-8')
    print('Unique metadata for 11 pages; sitemap includes 9 public pages. Account and payments are noindex.')

if __name__=='__main__':main()
