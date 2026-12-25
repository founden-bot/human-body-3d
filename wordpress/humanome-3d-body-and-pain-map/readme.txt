=== Humanome 3D Body and Pain Map ===
Contributors: glp1prices
Tags: anatomy, pain map, body chart, contact form 7, clinic
Requires at least: 6.4
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

A 3D body visitors turn and press, and a pain map patients mark before their visit. A block, a shortcode and a Contact Form 7 field.

== Description ==

Put a 3D human body on your WordPress site. For physiotherapists, chiropractors, massage therapists, doctors, trainers and teachers.

**Pain map.** Patients turn the body, press where it hurts, and say how strong it is from 0 to 10 and what it feels like: ache, stabbing, burning, tingling or numb. You read each place by name: "Left knee: ache, 6 out of 10." The body knows 51 areas, each with its side.

**3D body.** Visitors turn it, switch layers and press a part to read its name. Color any of 1,838 muscles, bones, joints, organs, vessels and nerves, with the name beside it, and turn the rest to glass. Good for a page about a knee operation, a rotator cuff or a slipped disc.

= Three ways to add it =

* **Block editor:** add the block "3D body" or "Pain map" and set it up in the sidebar. You see the body while you work.
* **Shortcode:** `[human_body mode="pain"]`, or `[human_body parts="heart,left-lung,right-lung" labels="1"]`.
* **Contact Form 7:** `[pain_map where-it-hurts]` in the form, `[where-it-hurts]` in the mail. Write `[pain_map* where-it-hurts]` when an answer is needed.

= With any other form plugin =

Add a paragraph field to your form, and put this above the form with the field's own id:

`[human_body mode="pain" fills="#wpforms-12-field_3"]`

What the patient marks is written in that field, and your form sends it like any other answer.

= Patients mark it in their language, you read it in yours =

The pain map speaks English, Spanish, French, German, Portuguese, Italian and Dutch. List the ones your patients can choose, your own first:

* `[human_body mode="pain" languages="en,es"]`
* `[pain_map where-it-hurts languages:en|es]` in Contact Form 7
* or tick them in the block's sidebar.

A patient who presses "Español" sees "Rodilla izquierda", and your form receives "Left knee: ache, 6 out of 10. Marked in Spanish."

= The ICD-10-CM code behind each place =

With a plan from Humanome, the service writes the official code behind each place: "Left knee: ache, 6 out of 10 (M25.562)."

* `[human_body mode="pain" codes="icd-10-cm"]`
* `[pain_map where-it-hurts codes:icd-10-cm]` in Contact Form 7

= What patients mark stays yours =

The marks go from the patient's browser to your form. They are never sent to Humanome.

= Free, or without our name =

The body is free on any site, a business's too, with a small "3D body by Humanome" at its foot. A plan at humanome.co takes that line off. Everything else is the same.

== External services ==

This plugin shows a page of Humanome (https://humanome.co) in a frame. That page draws the 3D body, so the body is always the newest one and your site has no large files to keep.

* When: each time somebody opens a page of yours with the body on it, and in the editor when you edit such a page.
* What is sent: what a browser sends for any page it opens (the visitor's IP address, the kind of browser, the address of your site), how the body is set up (its layers, parts and colors), and your key when you have one.
* What is not sent: what a patient marks on the pain map, and anything typed in your forms.

Humanome is operated by O-mega Enterprise, Inc. The service is provided by Humanome: [terms](https://humanome.co/legal/terms), [privacy policy](https://humanome.co/legal/privacy).

== Frequently Asked Questions ==

= Is it free? =

Yes, on as many pages as you like, with a small line that says who made it.

= Does a patient need an account? =

No.

= Does it work on a phone? =

Yes. One finger turns the body, two fingers move closer.

= Which languages does it speak? =

The pain map speaks seven: English, Spanish, French, German, Portuguese, Italian and Dutch. The names of muscles, bones and other parts on the 3D body are in English.

= Can I ask for the marks with my own form plugin? =

Yes. Give the id of a text field in your form as `fills`, and the marks are written there.

= Is it a medical device? =

No. It shows general anatomy, and a pain map is a note from your patient. It does not diagnose.

= Is there a female body? =

Not yet. The figure is one adult man, standing, in shorts.

= Where does the anatomy come from? =

From the open atlas Z-Anatomy and from BodyParts3D, by the Database Center for Life Science, under CC BY-SA 4.0, changed by Humanome. The list of part names in this plugin (assets/parts.json) comes from that atlas too, which is why the plugin is under GPLv3 or later.

== Changelog ==

= 1.0.0 =
* First version.
