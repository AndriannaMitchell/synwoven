// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Core UI helpers: topic catalog, DOM and text helpers. Loaded after engine/ and data/.
const CATS={
cpp:['C++ basics','Syntax, pointers, references, memory, classes'],
java:['Java basics','Syntax, strings, collections, exceptions'],
py:['Python','Syntax, lists, dicts, functions, PyMongo'],
oop:['OOP modeling and design','Encapsulation, polymorphism, relationships, patterns'],
dsa:['Data structures and algorithms','Big-O, sorting, trees, hash tables'],
math:['Discrete math','Logic, sets, counting, proofs, graphs'],
os:['Operating platforms','Processes, memory, concurrency, architecture'],
web:['Client/server and databases','CRUD, MongoDB, REST, HTTP'],
sql:['SQL','Queries, joins, grouping, normalization'],
gfx:['Graphics and OpenGL','Pipeline, camera math, lighting, scene layout'],
net:['Networking','OSI, TCP/UDP, DNS, ports, subnets'],
sec:['Secure coding','OWASP, injection, crypto, threat modeling'],
test:['Testing and QA','JUnit, mocks and stubs, edge and failure cases'],
swe:['Software engineering','SDLC, Agile, Git, teamwork'],
sad:['Systems analysis and design','Requirements, workflows, UML, access control'],
pm:['Project scheduling','Gantt charts, critical path, estimating'],
la:['Linear algebra','Vectors, matrices, linear systems, MATLAB'],
calc:['Calculus and precalculus','Functions, trig, limits, derivatives, integrals'],
stats:['Statistics and data analysis','Center, spread, inference, Pandas'],
fs:['Full-stack development','JavaScript, React, Express, REST'],
eth:['Ethics in computing','Bias, privacy, accessibility, inclusion']};
const DN=['','Easy','Medium','Hard'],DAY=BQ_UTIL.DAY;
const $=s=>document.getElementById(s);
const {esc,shuffle,ymd,seeded}=BQ_UTIL;
