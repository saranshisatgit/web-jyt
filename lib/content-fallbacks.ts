// Fallback content for routes that flow through /content/[slug] when the
// CMS doesn't (yet) have a page registered for that slug. Once admin
// creates the page in TipTap, the CMS content takes over automatically
// (the route prefers fetched data over this registry).
//
// Keep these strings as plain HTML — they get fed to dangerouslySetInnerHTML
// inside a <article className="prose prose-navy"> wrapper, so basic
// semantic markup (h2/h3/p/ul/ol/li/strong/em) is all that's needed.

export type ContentFallback = {
  title: string
  subtitle: string
  html: string
}

const PRIVACY_POLICY_HTML = `
  <h3>Introduction</h3>
  <p>
    At Jaal Yantra Textiles, we are committed to protecting your privacy and ensuring the security
    of your personal information. This Privacy Policy explains how we collect, use, disclose, and
    safeguard your information when you visit our website or use our services.
  </p>
  <p>
    Please read this privacy policy carefully. If you do not agree with the terms of this privacy
    policy, please do not access the site or use our services.
  </p>

  <h2>Information We Collect</h2>
  <p>We collect information that you provide directly to us, including:</p>
  <ul>
    <li><strong>Personal Information:</strong> Name, email address, phone number, and mailing address</li>
    <li><strong>Business Information:</strong> Company name, industry, and business requirements</li>
    <li><strong>Account Information:</strong> Username, password, and preferences</li>
    <li><strong>Communication Data:</strong> Messages, inquiries, and feedback you send to us</li>
    <li><strong>Transaction Information:</strong> Order details, payment information, and shipping data</li>
  </ul>

  <h3>Automatically Collected Information</h3>
  <p>When you visit our website, we automatically collect certain information about your device, including:</p>
  <ul>
    <li>IP address and browser type</li>
    <li>Operating system and device information</li>
    <li>Pages visited and time spent on pages</li>
    <li>Referring website and search terms</li>
    <li>Cookies and similar tracking technologies</li>
  </ul>

  <h2>How We Use Your Information</h2>
  <p>We use the information we collect for various purposes, including:</p>
  <ol>
    <li><strong>Service Delivery:</strong> To process orders, fulfill requests, and provide customer support</li>
    <li><strong>Communication:</strong> To send you updates, newsletters, and promotional materials</li>
    <li><strong>Personalization:</strong> To customize your experience and recommend relevant products</li>
    <li><strong>Analytics:</strong> To understand how our website is used and improve our services</li>
    <li><strong>Security:</strong> To protect against fraud, unauthorized access, and other security issues</li>
    <li><strong>Legal Compliance:</strong> To comply with legal obligations and enforce our terms</li>
  </ol>

  <h2>Information Sharing and Disclosure</h2>
  <p>We do not sell, trade, or rent your personal information to third parties. However, we may share your information in the following circumstances:</p>

  <h3>Service Providers</h3>
  <p>
    We may share your information with third-party service providers who perform services on our behalf,
    such as payment processing, shipping, email delivery, and analytics. These providers are contractually
    obligated to protect your information and use it only for the purposes we specify.
  </p>

  <h3>Business Transfers</h3>
  <p>
    If we are involved in a merger, acquisition, or sale of assets, your information may be transferred
    as part of that transaction. We will notify you of any such change and the choices you may have.
  </p>

  <h3>Legal Requirements</h3>
  <p>
    We may disclose your information if required by law, court order, or governmental regulation, or if
    we believe disclosure is necessary to protect our rights, your safety, or the safety of others.
  </p>

  <h2>Data Security</h2>
  <p>
    We implement appropriate technical and organizational measures to protect your personal information
    against unauthorized access, alteration, disclosure, or destruction. These measures include:
  </p>
  <ul>
    <li>Encryption of data in transit and at rest</li>
    <li>Regular security assessments and audits</li>
    <li>Access controls and authentication mechanisms</li>
    <li>Employee training on data protection</li>
    <li>Incident response and breach notification procedures</li>
  </ul>
  <p>
    However, no method of transmission over the internet or electronic storage is 100% secure. While we
    strive to protect your information, we cannot guarantee absolute security.
  </p>

  <h2>Your Rights and Choices</h2>
  <p>You have certain rights regarding your personal information:</p>

  <h3>Access and Correction</h3>
  <p>
    You have the right to access, update, or correct your personal information. You can do this by
    logging into your account or contacting us directly.
  </p>

  <h3>Data Deletion</h3>
  <p>
    You may request that we delete your personal information, subject to certain legal obligations
    that may require us to retain certain data.
  </p>

  <h3>Marketing Communications</h3>
  <p>
    You can opt out of receiving promotional emails by clicking the unsubscribe link in any email
    or by contacting us. Note that you may still receive transactional emails related to your orders
    or account.
  </p>

  <h3>Cookies and Tracking</h3>
  <p>
    You can control cookies through your browser settings. However, disabling cookies may affect
    your ability to use certain features of our website.
  </p>

  <h2>Children's Privacy</h2>
  <p>
    Our services are not intended for children under the age of 13. We do not knowingly collect
    personal information from children. If we become aware that we have collected information from
    a child under 13, we will take steps to delete that information.
  </p>

  <h2>International Data Transfers</h2>
  <p>
    Your information may be transferred to and processed in countries other than your country of
    residence. These countries may have data protection laws that differ from those in your country.
    We ensure appropriate safeguards are in place to protect your information in accordance with
    this privacy policy.
  </p>

  <h2>Changes to This Privacy Policy</h2>
  <p>
    We may update this privacy policy from time to time to reflect changes in our practices or legal
    requirements. We will notify you of any material changes by posting the new policy on our website
    and updating the "Last Updated" date.
  </p>
  <p>
    We encourage you to review this privacy policy periodically to stay informed about how we protect
    your information.
  </p>

  <h2>Contact Us</h2>
  <p>
    If you have questions, concerns, or requests regarding this privacy policy or our data practices,
    please contact us:
  </p>
  <ul>
    <li><strong>Email:</strong> privacy@jaalyantra.com</li>
    <li><strong>Address:</strong> Kotwali Bazaar Road, Dharamshala, HP 176215, INDIA</li>
  </ul>

  <p><strong>Last Updated:</strong> January 2025</p>
`

const SELLER_TERMS_HTML = `
  <p><em>Last updated 11 December 2026.</em> These terms apply to every business that sells, makes or ships
  through Jaal Yantra Textiles Pvt. Ltd. ("JYT", "we"): sellers running a store on JYT, makers and weavers,
  producers and manufacturers, and suppliers who ship orders for sellers. They sit alongside our general
  <a href="/terms-of-service">Terms and conditions</a> and <a href="/privacy-policy">Privacy policy</a>.
  By creating a partner account, or by selling, making or shipping through JYT, you accept them.</p>

  <h2>The short version</h2>
  <ul>
    <li><strong>We check you first.</strong> For handwoven and handmade products we send someone to your location.
      For everyone, a person on our team checks your details and products by hand.</li>
    <li><strong>Be honest about what you make</strong>, and pay and treat the people who make it fairly. No child or
      forced labour, ever.</li>
    <li><strong>Who holds the money:</strong> if the buyer pays through JYT, we hold it, handle refunds and tax, and pay
      you. If you use your own payment account, all of that is yours to handle, and you pay ₹1,000 a month (or your
      dedicated instance's platform fee) plus 15% on buyers we bring and on work by makers we onboarded.</li>
    <li><strong>What we charge:</strong> 2% for payments and 15% commission on sales we collect, taken from your payout.
      When a maker ships for you, the 15% is only on your share.</li>
    <li><strong>When you get paid:</strong> sellers 7 days after the buyer has everything; makers once the courier
      has the parcel.</li>
    <li><strong>Returns:</strong> the seller carries them. A maker who shipped as asked keeps their pay.</li>
  </ul>

  <h2>1. Who is who</h2>
  <ul>
    <li><strong>Seller</strong>: you run a store on JYT and sell to buyers.</li>
    <li><strong>Maker</strong>: you make goods: a weaver, artisan, workshop, producer or manufacturer. A maker may
      also ship orders straight to a seller's buyer ("drop-ship").</li>
    <li><strong>Buyer</strong>: the person who places an order on a store.</li>
  </ul>
  <p>One business can be a seller and a maker at the same time. The terms for each role apply to that part of
  your work.</p>

  <h2>2. Verification before you sell or make</h2>
  <p>Textiles carry claims (handloom, hand-stitched, naturally dyed, organic) that buyers cannot check themselves.
  So we check every business before it sells or makes through JYT:</p>
  <ul>
    <li><strong>Handwoven and handmade products: we send someone to your location.</strong> They visit your workshop
      or home loom, meet the people who do the work, see the looms and tools, and look at where your yarn and dyes
      come from.</li>
    <li><strong>Every business: manual checks.</strong> A person on our team checks your identity, your tax
      registration (GSTIN where you have one), your bank account and your address, and looks at your product
      photos and descriptions before they go live.</li>
    <li>We may check again when something important changes, or when we have reason to look again.</li>
  </ul>
  <p>You agree to:</p>
  <ul>
    <li>give true information about your business, your identity, your tax registration (GSTIN where you
      have one), your bank account and your workshop address, and keep it up to date;</li>
    <li>allow the verification, and a fresh one when something material changes or we have reason to look again;</li>
    <li>describe every product honestly: the fibre, the process (handloom or power loom, hand or machine
      embroidery, natural or synthetic dye), the size, and who made it;</li>
    <li>pay the people who work for you at least the legal minimum wage, on time, in safe conditions;</li>
    <li>never use child labour or forced labour, at any stage, including work given out to homes or other workshops;</li>
    <li>tell us before you hand any part of a JYT order to another workshop.</li>
  </ul>
  <p>We may pause or end your account, hide your products, and hold payments that relate to a breach, if a
  verification fails or any of these commitments is broken.</p>

  <h2>3. Who takes the buyer's money: merchant of record</h2>
  <p>Each store chooses how buyers pay. That choice decides who the <strong>merchant of record</strong> is: the
  party that takes the money and answers for it.</p>
  <h3>3a. Paid through JYT's payment services</h3>
  <p>When a buyer pays through JYT's own payment services (for example our PayU, Stripe or crypto checkout),
  <strong>JYT is the merchant of record</strong> for that payment. We hold the money, handle refunds to the buyer,
  answer chargebacks, and account for the tax we collect on the sale. We then pay the seller and the maker as set
  out in section 5.</p>
  <h3>3b. Paid through the seller's own payment services</h3>
  <p>A seller may connect their own payment account instead (for example their own PayU merchant account or their
  own Stripe account). Then <strong>the seller is the merchant of record</strong> for those sales, and the seller
  alone is responsible for:</p>
  <ul>
    <li>the payment provider's fees and terms;</li>
    <li>refunds to buyers, chargebacks and disputes;</li>
    <li>tax invoices, collecting and paying GST and any other tax on the sale;</li>
    <li>paying any maker who ships or makes the order. JYT does not pay a maker for a sale whose money it never held.</li>
  </ul>
  <p>Because JYT does not hold this money, the 2% gateway charge does not apply. Instead we invoice you as set out in
  section 4 ("Sellers using their own payment account").</p>

  <h2>4. Charges</h2>
  <ul>
    <li><strong>Store fee on sales JYT collects:</strong> a payment-gateway charge (2% of the order total) and a
      platform commission (15%), unless your written agreement with JYT sets a different rate. The fee is taken
      out of your payout.</li>
    <li><strong>Drop-ship lines:</strong> on a line a maker ships for you, the 15% commission is charged only on
      your share of that line (the price before tax, less the maker's pay), not on the whole price. The 2% gateway
      charge stays on the whole order.</li>
    <li><strong>Cash on delivery:</strong> where offered, up to ₹15,000 per order, with a ₹200 charge to the buyer,
      only to places the courier serves for cash collection.</li>
    <li><strong>Shipping:</strong> not included. When you ship through JYT, the courier cost is charged for each
      parcel. The buyer's shipping charge goes towards it and is not part of your share.</li>
    <li>Plan or subscription charges, where you have chosen a paid plan, are as listed on your plan.</li>
  </ul>
  <h3>Sellers using their own payment account</h3>
  <ul>
    <li><strong>On a dedicated JYT instance:</strong> only the platform fee for that instance, as agreed with you.</li>
    <li><strong>Otherwise:</strong> a platform fee of <strong>₹1,000 a month</strong>.</li>
    <li><strong>Shipping:</strong> the ₹1,000 plan includes <strong>5 shipments a month</strong> through JYT's
      shipping, each weighing up to <strong>1 kg</strong>. Unused shipments do not carry over. A parcel over 1 kg,
      and each shipment after the fifth in a month, is charged at the courier cost on your monthly bill. This
      applies to parcels shipped from 1 January 2027.</li>
    <li><strong>Plus, in either case, a 15% commission</strong> on sales to buyers JYT brought to your store, and on
      goods made or shipped by makers JYT onboarded (for example, a maker who drop-ships for you).</li>
    <li>We invoice these monthly. You pay the payment provider's own fees directly.</li>
  </ul>
  <p>Every charge appears in your partner portal before it is deducted.</p>

  <h2>5. Getting paid</h2>
  <h3>Sellers</h3>
  <ul>
    <li>For each sale JYT collected, you are owed the items' price after discounts and before tax, less the maker's
      pay on drop-ship lines, less refunds to the buyer, less the store fee.</li>
    <li>It becomes payable <strong>7 days after the whole order is delivered</strong>, so a return can be raised before
      money leaves JYT.</li>
    <li>Tax collected on the sale is not part of your share. JYT accounts for it as merchant of record.</li>
  </ul>
  <h3>Makers shipping for a seller (drop-ship)</h3>
  <ul>
    <li>The seller sets your pay for each product: either a share of the price (the seller keeps 15% to 20%) or a
      fixed amount in rupees. You see it before you accept an order.</li>
    <li>Your pay is fixed when you accept the order. If the order is changed afterwards (for example, a different
      quantity), it is recalculated at the same rate.</li>
    <li>You are owed it <strong>once the courier has the parcel</strong>.</li>
    <li>Money already paid to you for an order outside JYT (for example by bank transfer) counts towards what you
      are owed. You are never paid twice for the same order.</li>
  </ul>
  <h3>Everyone</h3>
  <ul>
    <li>We pay in Indian rupees into the bank account verified on your account.</li>
    <li>If we pay you more than you are owed (for example, a buyer is refunded after your payout), we record the
      difference and take it off your next payout.</li>
    <li>We may hold a payment while we look into a complaint, a chargeback, a failed verification or suspected fraud,
      and tell you why.</li>
  </ul>

  <h2>6. Returns and refunds</h2>
  <ul>
    <li>A buyer's return or refund on a sale is carried by the <strong>seller</strong>: it comes off the seller's share
      of that sale. Where it is more than the seller's share, JYT carries the rest.</li>
    <li>A maker who shipped the order as asked <strong>keeps their pay</strong> when the buyer returns it.</li>
    <li>This does not cover goods that were faulty, not as described, or not what was ordered. The maker who made
      or shipped them is responsible for those, and we may recover the cost from their payouts.</li>
    <li>Refunds to the buyer go back the way they paid.</li>
  </ul>

  <h2>7. Drop-ship</h2>
  <ul>
    <li>Makers who ship for sellers are listed in the seller's directory by default. A maker can hide themselves at
      any time. Orders already accepted stay with them.</li>
    <li>A maker sees what to pack and where to send it, never the price the buyer paid. The buyer's address is shared
      with the maker only to deliver the order, and must not be used for anything else.</li>
    <li>A maker should accept a new order and book the courier pickup within 2 working days. We send a reminder
      after 24 hours.</li>
  </ul>

  <h2>8. Your products and listings</h2>
  <p>You keep the rights in your designs and photographs. You allow JYT to show, describe and promote them on JYT
  stores, partner stores, marketplaces and our channels while they are listed, and for records afterwards. You
  confirm you have the right to sell everything you list.</p>

  <h2>9. Ending the arrangement</h2>
  <p>You can stop selling or making through JYT at any time. Orders already placed are completed, and money owed
  either way is settled. We may suspend or end your account for a breach of these terms, with notice where the law
  requires it.</p>

  <h2>10. Changes</h2>
  <p>We will tell you at least 15 days before a change to these terms takes effect, by email or in your partner
  portal, unless the law requires a change sooner. Charges never change for an order already placed.</p>

  <h2>11. Law and disputes</h2>
  <p>These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts
  at New Delhi. Before going to court, please raise the matter with us through our
  <a href="/stakeholders/grievance">grievance process</a> and give us 30 days to resolve it.</p>
`

const SUPPLY_TERMS_HTML = `
  <p><em>Last updated 9 December 2026.</em> These terms apply to every business that makes or supplies goods
  <strong>for</strong> Jaal Yantra Textiles Pvt. Ltd. ("JYT", "we"): weavers, workshops, producers, manufacturers
  and material suppliers who take our inventory orders or production runs. They cover work done for JYT, not
  selling to buyers. Selling is covered by our <a href="/seller-terms">Seller and maker terms</a>. These terms sit
  alongside those, our general <a href="/terms-of-service">Terms and conditions</a> and our
  <a href="/privacy-policy">Privacy policy</a>. By accepting these terms in your partner portal or app, or by
  accepting an order or production run from JYT, you accept them.</p>

  <h2>The short version</h2>
  <ul>
    <li><strong>Every job is in writing.</strong> Each order or production run shows what to make, how many, the
      price and the date. Accepting it is your agreement.</li>
    <li><strong>We check quality when goods arrive.</strong> Pieces that fail are remade or repaired at your cost.
      If that can't be done, we don't pay for those pieces.</li>
    <li><strong>You are paid within 15 days</strong> of the goods reaching us and passing the quality check.</li>
    <li><strong>Our designs stay ours.</strong> Designs, patterns, samples and photos we give you belong to JYT or
      our customer. You may not make or sell them for anyone else unless we agree in writing.</li>
    <li><strong>Our materials stay ours.</strong> Use them only for our job and return what's left.</li>
    <li><strong>Fair work.</strong> Pay your people fairly and on time. No child or forced labour, ever.</li>
  </ul>

  <h2>1. Who this is for</h2>
  <ul>
    <li><strong>Supplier</strong>: you sell us materials or goods through an inventory order (for example yarn,
      fabric, trims or finished pieces).</li>
    <li><strong>Maker</strong>: you make goods for us through a production run: to our design, from our sample,
      or as job work on material we give you.</li>
  </ul>
  <p>One business can be a supplier, a maker and a seller at the same time. The terms for each role apply to that
  part of your work.</p>

  <h2>2. Orders and production runs</h2>
  <ul>
    <li>Every job comes as an inventory order or production run in your partner portal or app. It says what to
      make or supply, the quantity, the specification or sample to match, the price and the date we need it.</li>
    <li>When you accept a job, that is a firm agreement at that price. The price does not change for that job
      unless we both agree in the portal.</li>
    <li>If anything changes (quantity, design, date), we agree it in the portal so both sides have the same record.</li>
    <li>If you see you will be late, tell us as soon as you know. We will agree a new date with you.</li>
  </ul>

  <h2>3. Materials we give you</h2>
  <ul>
    <li>Yarn, fabric, trims or anything else we send you for a job stays JYT's property until it is made up into
      the goods we ordered.</li>
    <li>Use it only for our job. Record what you use in the portal or app, and return what is left over when
      the job is done.</li>
    <li>Material lost or damaged while in your care, beyond the normal wastage agreed for the job, is at your cost.
      We may take it off what we owe you.</li>
  </ul>

  <h2>4. Delivery</h2>
  <ul>
    <li>Pack goods well and send them to the address on the order, by the date on it.</li>
    <li>Goods stay your responsibility until they reach us. A courier booking or dispatch is not delivery.</li>
    <li>When goods arrive we count them and record what came. If less arrives than was sent, we sort it out with
      you and the courier. We pay only for what reached us.</li>
  </ul>

  <h2>5. Quality check</h2>
  <ul>
    <li>We check every delivery when it arrives, against the order, the specification and any approved sample.</li>
    <li>If pieces fail, we tell you which and why, with photos. You remake or repair them <strong>at your
      cost</strong>, within the time we agree with you.</li>
    <li>If they can't be remade or repaired, or are not done in the agreed time, <strong>we don't pay for those
      pieces</strong>. You collect them, or we send them back at your cost.</li>
    <li>Goods that pass are paid for as set out in section 6.</li>
  </ul>

  <h2>6. Getting paid</h2>
  <ul>
    <li>You are paid for the pieces that passed the quality check, at the price on the job,
      <strong>within 15 days</strong> of the goods reaching us and passing the check.</li>
    <li>We pay in Indian rupees into the bank account verified on your account. If you are registered for GST,
      send a tax invoice for the job. Payment follows the invoice.</li>
    <li>Any advance we paid for the job counts towards what you are owed. You are never paid twice for the
      same work.</li>
    <li>If you owe us money (for example for lost material or an overpayment), we may take it off what we owe you,
      and show it in your portal.</li>
    <li>We may hold a payment while we look into a quality dispute, a shortfall or suspected fraud, and tell you why.</li>
  </ul>

  <h2>7. Designs, samples and confidentiality</h2>
  <ul>
    <li>Designs, patterns, tech packs, samples, artwork and photos we give you, and the goods made from them, belong to
      JYT or to our customer.</li>
    <li>Keep them confidential. Don't make, sell, show or share them, or anything closely copied from them, for anyone
      else, unless JYT agrees in writing first. Extra pieces and seconds made to our designs are included.</li>
    <li>Return samples and patterns when we ask.</li>
    <li>Your own designs, techniques and skills stay yours. We may say that you made the work we sell, so buyers know
      who made it.</li>
  </ul>

  <h2>8. Fair work and verification</h2>
  <p>Section 2 of the <a href="/seller-terms">Seller and maker terms</a> (verification, honest descriptions, fair pay,
  no child or forced labour) applies to work you do for JYT too. Tell us before you hand any part of our job to another
  workshop.</p>

  <h2>9. Ending the arrangement</h2>
  <p>You can stop taking work from JYT at any time. Jobs you have already accepted are finished, or the change is agreed
  with us. Our materials are returned, and money owed either way is settled. We may stop sending you work, or end the
  arrangement, for a breach of these terms.</p>

  <h2>10. Changes</h2>
  <p>We will tell you at least 15 days before a change to these terms takes effect, by email or in your partner portal,
  unless the law requires a change sooner. A change never alters a job you have already accepted.</p>

  <h2>11. Law and disputes</h2>
  <p>These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts at
  New Delhi. Before going to court, please raise the matter with us through our
  <a href="/stakeholders/grievance">grievance process</a> and give us 30 days to resolve it.</p>
`

const TERMS_OF_SERVICE_HTML = `
  <h2>Introduction</h2>
  <p>
    Welcome to Jaal Yantra Textiles. These Terms and Conditions govern your use of our website
    and services. By accessing or using our website, you agree to be bound by these terms. If you
    do not agree with any part of these terms, please do not use our website or services.
  </p>

  <h2>Applicable Law</h2>
  <p>
    These Terms and Conditions are governed by and construed in accordance with the laws of the
    jurisdiction from which you are accessing this website. Your use of this website and any
    disputes arising from it are subject to the laws applicable in your location.
  </p>
  <p>
    By using our website, you consent to the jurisdiction and venue of the courts in your
    location for any disputes that may arise from your use of our services.
  </p>

  <h2>Reporting Content</h2>
  <p>
    If you believe that any content on our website violates your rights, infringes on intellectual
    property, or is otherwise inappropriate, please report it to us immediately. We take all
    reports seriously and will investigate them promptly.
  </p>
  <p>To report content, please send an email to: <strong>report@jaalyantra.com</strong></p>
  <p>Please include the following information in your report:</p>
  <ul>
    <li>A detailed description of the content in question</li>
    <li>The URL or location of the content on our website</li>
    <li>Your contact information</li>
    <li>The reason for your report</li>
    <li>Any supporting documentation or evidence</li>
  </ul>

  <h2>Intellectual Property Rights</h2>
  <p>
    All content, materials, designs, images, text, graphics, logos, and other intellectual property
    displayed on this website are the exclusive property of Jaal Yantra Textiles Pvt. Ltd. or our
    licensors. This includes but is not limited to:
  </p>
  <ul>
    <li>Textile designs and patterns</li>
    <li>Product photographs and images</li>
    <li>Website design and layout</li>
    <li>Written content and descriptions</li>
    <li>Trademarks, service marks, and logos</li>
    <li>Software and code</li>
  </ul>

  <h3>Ownership and Rights</h3>
  <p>
    We reserve all rights to our intellectual property. You may not copy, reproduce, distribute,
    modify, create derivative works from, publicly display, or otherwise use any of our content
    without our prior written permission.
  </p>

  <h2>Data Ownership and Storage</h2>
  <p>
    All data collected, stored, and processed through our website and services belongs to Jaal
    Yantra Textiles Pvt. Ltd. This includes:
  </p>
  <ul>
    <li>User account information</li>
    <li>Order and transaction data</li>
    <li>Communication records</li>
    <li>Usage analytics and behavior data</li>
    <li>Any content you submit or upload</li>
  </ul>

  <h3>Data Usage Rights</h3>
  <p>
    We reserve the right to use, analyze, and process all data collected through our services for
    the following purposes:
  </p>
  <ul>
    <li>Improving our products and services</li>
    <li>Analyzing user behavior and preferences</li>
    <li>Marketing and promotional activities</li>
    <li>Business analytics and reporting</li>
    <li>Compliance with legal obligations</li>
  </ul>

  <h2>User Responsibilities</h2>
  <p>When using our website and services, you agree to:</p>
  <ul>
    <li>Provide accurate and truthful information</li>
    <li>Maintain the security of your account credentials</li>
    <li>Not engage in any fraudulent or illegal activities</li>
    <li>Not attempt to gain unauthorized access to our systems</li>
    <li>Not use our services to harm others or violate their rights</li>
    <li>Comply with all applicable laws and regulations</li>
  </ul>

  <h2>Prohibited Activities</h2>
  <p>You are expressly prohibited from:</p>
  <ul>
    <li>Copying, reproducing, or distributing our content without permission</li>
    <li>Using our website for any unlawful purpose</li>
    <li>Attempting to reverse engineer or decompile our software</li>
    <li>Interfering with or disrupting our services</li>
    <li>Collecting user data without authorization</li>
    <li>Impersonating another person or entity</li>
    <li>Uploading malicious code or viruses</li>
  </ul>

  <h2>Product Information and Orders</h2>
  <p>
    We strive to provide accurate product descriptions, images, and pricing. However, we do not
    warrant that product descriptions, images, or other content are accurate, complete, or
    error-free.
  </p>
  <p>We reserve the right to:</p>
  <ul>
    <li>Modify or discontinue products without notice</li>
    <li>Limit quantities available for purchase</li>
    <li>Refuse or cancel orders at our discretion</li>
    <li>Correct pricing errors</li>
    <li>Update product information as needed</li>
  </ul>

  <h2>Limitation of Liability</h2>
  <p>To the fullest extent permitted by law, Jaal Yantra Textiles Pvt. Ltd. shall not be liable for:</p>
  <ul>
    <li>Any indirect, incidental, special, or consequential damages</li>
    <li>Loss of profits, revenue, or business opportunities</li>
    <li>Loss of data or information</li>
    <li>Interruption of service or access to our website</li>
    <li>Errors or omissions in content</li>
  </ul>
  <p>
    Our total liability to you for any claims arising from your use of our services shall not
    exceed the amount you paid to us in the twelve months preceding the claim.
  </p>

  <h2>Indemnification</h2>
  <p>
    You agree to indemnify, defend, and hold harmless Jaal Yantra Textiles Pvt. Ltd., its officers,
    directors, employees, and agents from any claims, damages, losses, liabilities, and expenses
    (including legal fees) arising from:
  </p>
  <ul>
    <li>Your use of our website or services</li>
    <li>Your violation of these Terms and Conditions</li>
    <li>Your violation of any rights of another party</li>
    <li>Your breach of any applicable laws or regulations</li>
  </ul>

  <h2>Third-Party Links and Services</h2>
  <p>
    Our website may contain links to third-party websites or services. We are not responsible for
    the content, privacy practices, or terms of service of these third-party sites. Your use of
    third-party websites is at your own risk.
  </p>

  <h2>Modifications to Terms</h2>
  <p>
    We reserve the right to modify these Terms and Conditions at any time without prior notice.
    Changes will be effective immediately upon posting to our website. Your continued use of our
    services after any modifications constitutes your acceptance of the updated terms.
  </p>
  <p>We encourage you to review these Terms and Conditions periodically to stay informed of any changes.</p>

  <h2>Account Termination</h2>
  <p>
    We reserve the right to suspend or terminate your account and access to our services at any
    time, with or without cause, and with or without notice. Reasons for termination may include:
  </p>
  <ul>
    <li>Violation of these Terms and Conditions</li>
    <li>Fraudulent or illegal activity</li>
    <li>Abuse of our services or staff</li>
    <li>Non-payment of fees</li>
    <li>Inactivity for an extended period</li>
  </ul>

  <h2>Dispute Resolution</h2>
  <p>
    In the event of any dispute arising from these Terms and Conditions or your use of our services,
    we encourage you to contact us first to seek an amicable resolution. If we cannot resolve the
    dispute informally, it shall be resolved through binding arbitration or in the courts of the
    jurisdiction applicable to your location.
  </p>

  <h2>Severability</h2>
  <p>
    If any provision of these Terms and Conditions is found to be invalid, illegal, or unenforceable,
    the remaining provisions shall continue in full force and effect. The invalid provision shall be
    modified to the minimum extent necessary to make it valid and enforceable.
  </p>

  <h2>Entire Agreement</h2>
  <p>
    These Terms and Conditions, together with our Privacy Policy and any other legal notices
    published on our website, constitute the entire agreement between you and Jaal Yantra Textiles
    Pvt. Ltd. regarding your use of our services.
  </p>

  <h2>Contact Information</h2>
  <p>If you have any questions, concerns, or feedback regarding these Terms and Conditions, please contact us:</p>
  <ul>
    <li><strong>General Inquiries:</strong> info@jaalyantra.com</li>
    <li><strong>Content Reports:</strong> report@jaalyantra.com</li>
    <li><strong>Legal Matters:</strong> legal@jaalyantra.com</li>
    <li><strong>Address:</strong> Kotwali Bazaar Road, Dharamshala, HP 176215, INDIA</li>
  </ul>

  <h2>Acceptance of Terms</h2>
  <p>
    By using our website and services, you acknowledge that you have read, understood, and agree
    to be bound by these Terms and Conditions. If you do not agree with these terms, you must
    immediately cease using our website and services.
  </p>

  <p><strong>Last Updated:</strong> January 2025</p>
`

export const CONTENT_FALLBACKS: Record<string, ContentFallback> = {
  "privacy-policy": {
    title: "Privacy policy.",
    subtitle: "How we collect, use, and protect your personal information.",
    html: PRIVACY_POLICY_HTML,
  },
  "seller-terms": {
    title: "Seller and maker terms.",
    subtitle: "Payments, merchant of record, charges, returns and verification for everyone who sells or makes through JYT.",
    html: SELLER_TERMS_HTML,
  },
  "supply-terms": {
    title: "Making and supplying for JYT.",
    subtitle: "Orders, quality checks, payment, designs and materials for everyone who makes or supplies goods for JYT.",
    html: SUPPLY_TERMS_HTML,
  },
  "terms-of-service": {
    title: "Terms and conditions.",
    subtitle: "Please read these terms carefully before using our services.",
    html: TERMS_OF_SERVICE_HTML,
  },
}

export function getContentFallback(slug: string): ContentFallback | null {
  return CONTENT_FALLBACKS[slug] ?? null
}
