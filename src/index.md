---
title: "Mahipat Jadav"
layout: "base.njk"
description: "Mahipat Jadav is a software architect at Bluecopa. He writes about JavaScript, AI tooling and frontend architecture."
---

<h1 class="tagline">Architect / Frontend / Writer</h1>

<p class="lede">I build web products at Bluecopa, in Ahmedabad. Fourteen years in, and I still care most about how fast a page feels.</p>

Most of my work sits close to the frontend: architecture, design systems, performance and the tooling that keeps a team fast. Lately a lot of that means putting AI to real work inside products instead of demos.

Before Bluecopa I worked at EnterpriseMinds, Noon Academy, Cleartrip, Polycom and Alpine Health.

Away from the screen I ride my bike and take long walks on the beach.

## Recent writing

{% set posts = collections.posts | reverse | head(5) %}
{% include "post-list.njk" %}

[All posts](/blog/)
