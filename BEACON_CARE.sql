DROP DATABASE IF EXISTS beacon_care;
create database  beaconcare;
use beaconcare;

create table clinic(
clinicid int primary key not null,
name varchar(100) not null,
city varchar(60) not null,
address varchar(200) not null,
avgrating decimal(3,1)
);

create table service(
serviceid int primary key not null,
servicename varchar(100) not null,
category varchar(60) not null
);

create table offers(
clinicid int not null,
serviceid int not null,
fee int not null,
primary key (clinicid, serviceid),
foreign key (clinicid) references clinic(clinicid),
foreign key (serviceid) references service(serviceid)
);

create table useraccount(
userid int primary key not null,
username varchar(50) not null,
passwordhash varchar(100) not null,
role varchar(30) not null,
clinicid int null,
foreign key (clinicid) references clinic(clinicid)
);

create table auditlog(
logid int primary key not null,
userid int not null,
action varchar(150) not null,
tablename varchar(50) not null,
loggedat datetime not null,
foreign key (userid) references useraccount(userid)
);

create table counselor(
counselorid int primary key not null,
clinicid int not null,
name varchar(100) not null,
qualification varchar(100) not null,
experienceyears int,
foreign key (clinicid) references clinic(clinicid)
);

create table specialization(
specid int primary key not null,
specname varchar(100) not null
);

create table language(
languageid int primary key not null,
languagename varchar(50) not null
);

create table specializesin(
counselorid int not null,
specid int not null,
primary key (counselorid, specid),
foreign key (counselorid) references counselor(counselorid),
foreign key (specid) references specialization(specid)
);

create table speaks(
counselorid int not null,
languageid int not null,
primary key (counselorid, languageid),
foreign key (counselorid) references counselor(counselorid),
foreign key (languageid) references language(languageid)
);

-- weak entity: key is (counselorid, slotno)
create table slot(
counselorid int not null,
slotno int not null,
slotdate date not null,
starttime varchar(10) not null,
endtime varchar(10) not null,
status varchar(20) not null,
primary key (counselorid, slotno),
foreign key (counselorid) references counselor(counselorid)
);

create table patient(
patientid int primary key not null,
name varchar(100) not null,
phone varchar(20) not null,
email varchar(100),
dateofbirth date not null
);

create table helprequest(
requestid int primary key not null,
patientid int not null,
specid int not null,
triagescore int not null,
urgencylevel varchar(20) not null,
city varchar(60) not null,
language varchar(50) not null,
budget int not null,
foreign key (patientid) references patient(patientid),
foreign key (specid) references specialization(specid)
);

create table matchedwith(
clinicid int not null,
requestid int not null,
matchscore int not null,
primary key (clinicid, requestid),
foreign key (clinicid) references clinic(clinicid),
foreign key (requestid) references helprequest(requestid)
);

-- primary key (counselorid, slotno) means one slot can be booked only once
-- (this stops double booking)
create table books(
counselorid int not null,
slotno int not null,
requestid int not null,
bookedat datetime not null,
primary key (counselorid, slotno),
foreign key (counselorid, slotno) references slot(counselorid, slotno),
foreign key (requestid) references helprequest(requestid)
);

create table emergencyhelpline(
helplineid int primary key not null,
orgname varchar(100) not null,
phone varchar(30) not null
);

-- SECTION 2: INSERT SAMPLE DATA

-- clinic
insert into clinic (clinicid, name, city, address, avgrating)
values (1, 'hope mind clinic', 'lahore', 'gulberg 3 lahore', 4.6);
insert into clinic (clinicid, name, city, address, avgrating)
values (2, 'serenity care', 'sahiwal', 'main bazar sahiwal', 4.2);
insert into clinic (clinicid, name, city, address, avgrating)
values (3, 'calm minds centre', 'lahore', 'dha phase 5 lahore', 3.9);
insert into clinic (clinicid, name, city, address, avgrating)
values (4, 'riphah wellness', 'sahiwal', 'campus road sahiwal', 4.5);

-- service
insert into service (serviceid, servicename, category)
values (1, 'individual therapy', 'therapy');
insert into service (serviceid, servicename, category)
values (2, 'family counseling', 'counseling');
insert into service (serviceid, servicename, category)
values (3, 'psychiatric consultation', 'medical');
insert into service (serviceid, servicename, category)
values (4, 'crisis intervention', 'emergency');

-- offers
insert into offers (clinicid, serviceid, fee) values (1, 1, 3000);
insert into offers (clinicid, serviceid, fee) values (1, 3, 5000);
insert into offers (clinicid, serviceid, fee) values (2, 1, 1500);
insert into offers (clinicid, serviceid, fee) values (2, 2, 2000);
insert into offers (clinicid, serviceid, fee) values (3, 1, 2500);
insert into offers (clinicid, serviceid, fee) values (4, 1, 1800);
insert into offers (clinicid, serviceid, fee) values (4, 4, 2500);

-- useraccount
insert into useraccount (userid, username, passwordhash, role, clinicid)
values (1, 'admin', 'admin123', 'admin', null);
insert into useraccount (userid, username, passwordhash, role, clinicid)
values (2, 'hope_staff', 'staff123', 'clinic staff', 1);
insert into useraccount (userid, username, passwordhash, role, clinicid)
values (3, 'serenity_staff', 'staff123', 'clinic staff', 2);

-- counselor
insert into counselor (counselorid, clinicid, name, qualification, experienceyears)
values (1, 1, 'dr sara khan', 'phd clinical psychology', 10);
insert into counselor (counselorid, clinicid, name, qualification, experienceyears)
values (2, 1, 'dr omar farooq', 'md psychiatry', 8);
insert into counselor (counselorid, clinicid, name, qualification, experienceyears)
values (3, 2, 'ms hina malik', 'ms psychology', 5);
insert into counselor (counselorid, clinicid, name, qualification, experienceyears)
values (4, 3, 'mr bilal ahmed', 'ms counseling', 4);
insert into counselor (counselorid, clinicid, name, qualification, experienceyears)
values (5, 4, 'dr zainab ali', 'phd psychology', 7);

-- specialization
insert into specialization (specid, specname) values (1, 'anxiety');
insert into specialization (specid, specname) values (2, 'depression');
insert into specialization (specid, specname) values (3, 'trauma');
insert into specialization (specid, specname) values (4, 'suicidal ideation');
insert into specialization (specid, specname) values (5, 'family issues');

-- language
insert into language (languageid, languagename) values (1, 'urdu');
insert into language (languageid, languagename) values (2, 'english');
insert into language (languageid, languagename) values (3, 'punjabi');

-- specializesin
insert into specializesin (counselorid, specid) values (1, 1);
insert into specializesin (counselorid, specid) values (1, 2);
insert into specializesin (counselorid, specid) values (1, 4);
insert into specializesin (counselorid, specid) values (2, 2);
insert into specializesin (counselorid, specid) values (2, 4);
insert into specializesin (counselorid, specid) values (3, 1);
insert into specializesin (counselorid, specid) values (3, 5);
insert into specializesin (counselorid, specid) values (4, 3);
insert into specializesin (counselorid, specid) values (5, 2);
insert into specializesin (counselorid, specid) values (5, 4);

-- speaks
insert into speaks (counselorid, languageid) values (1, 1);
insert into speaks (counselorid, languageid) values (1, 2);
insert into speaks (counselorid, languageid) values (2, 2);
insert into speaks (counselorid, languageid) values (3, 1);
insert into speaks (counselorid, languageid) values (3, 3);
insert into speaks (counselorid, languageid) values (4, 1);
insert into speaks (counselorid, languageid) values (5, 1);
insert into speaks (counselorid, languageid) values (5, 3);

-- slot
insert into slot (counselorid, slotno, slotdate, starttime, endtime, status)
values (1, 1, '2026-12-10', '10:00', '11:00', 'available');
insert into slot (counselorid, slotno, slotdate, starttime, endtime, status)
values (1, 2, '2026-12-12', '12:00', '13:00', 'available');
insert into slot (counselorid, slotno, slotdate, starttime, endtime, status)
values (2, 1, '2026-12-09', '09:00', '10:00', 'available');
insert into slot (counselorid, slotno, slotdate, starttime, endtime, status)
values (3, 1, '2026-12-08', '11:00', '12:00', 'available');
insert into slot (counselorid, slotno, slotdate, starttime, endtime, status)
values (4, 1, '2026-12-14', '14:00', '15:00', 'available');
insert into slot (counselorid, slotno, slotdate, starttime, endtime, status)
values (5, 1, '2026-12-07', '10:00', '11:00', 'available');
insert into slot (counselorid, slotno, slotdate, starttime, endtime, status)
values (5, 2, '2026-12-13', '16:00', '17:00', 'available');

-- patient
insert into patient (patientid, name, phone, email, dateofbirth)
values (1, 'ali raza', '03001234567', 'ali@example.com', '2001-05-14');
insert into patient (patientid, name, phone, email, dateofbirth)
values (2, 'fatima noor', '03017654321', 'fatima@example.com', '1998-11-02');
insert into patient (patientid, name, phone, email, dateofbirth)
values (3, 'usman tariq', '03021112223', 'usman@example.com', '1995-03-21');

-- helprequest (urgency is 'low' at first, we fix it in the UPDATE section)
insert into helprequest (requestid, patientid, specid, triagescore, urgencylevel, city, language, budget)
values (1, 1, 2, 1, 'low', 'lahore', 'english', 4000);
insert into helprequest (requestid, patientid, specid, triagescore, urgencylevel, city, language, budget)
values (2, 2, 4, 5, 'low', 'sahiwal', 'urdu', 3000);
insert into helprequest (requestid, patientid, specid, triagescore, urgencylevel, city, language, budget)
values (3, 3, 1, 3, 'low', 'sahiwal', 'urdu', 2000);

-- matchedwith
insert into matchedwith (clinicid, requestid, matchscore) values (1, 1, 80);
insert into matchedwith (clinicid, requestid, matchscore) values (4, 2, 90);
insert into matchedwith (clinicid, requestid, matchscore) values (2, 3, 85);

-- auditlog
insert into auditlog (logid, userid, action, tablename, loggedat)
values (1, 1, 'new request 1', 'helprequest', '2026-12-06 10:00:00');
insert into auditlog (logid, userid, action, tablename, loggedat)
values (2, 1, 'new request 2', 'helprequest', '2026-12-06 10:05:00');

-- emergencyhelpline (verify numbers before presenting)
insert into emergencyhelpline (helplineid, orgname, phone)
values (1, 'umang pakistan helpline', '03117786264');
insert into emergencyhelpline (helplineid, orgname, phone)
values (2, 'rozan counseling helpline', '03041111741');

-- SECTION 3: SELECT

select * from clinic;
select * from service;
select * from offers;
select * from useraccount;
select * from auditlog;
select * from counselor;
select * from specialization;
select * from language;
select * from specializesin;
select * from speaks;
select * from slot;
select * from patient;
select * from helprequest;
select * from matchedwith;
select * from books;
select * from emergencyhelpline;

-- SECTION 4: UPDATE

-- triage: set urgency level from triage score
update helprequest
set urgencylevel = 'critical'
where triagescore >= 4;

update helprequest
set urgencylevel = 'high'
where triagescore = 3;

update helprequest
set urgencylevel = 'medium'
where triagescore = 2;

update helprequest
set urgencylevel = 'low'
where triagescore < 2;

-- booking a slot (request 2 books counselor 5, slot 1)
insert into books (counselorid, slotno, requestid, bookedat)
values (5, 1, 2, '2026-12-06 11:00:00');

update slot
set status = 'booked'
where counselorid = 5 and slotno = 1;

-- trying to book the same slot again gives a primary key error
-- insert into books (counselorid, slotno, requestid, bookedat)
-- values (5, 1, 1, '2026-12-06 11:05:00');

insert into auditlog (logid, userid, action, tablename, loggedat)
values (3, 1, 'booked slot 5-1 for request 2', 'books', '2026-12-06 11:00:00');

update clinic
set avgrating = 4.7
where clinicid = 1;

update counselor
set experienceyears = 11
where counselorid = 1;

update offers
set fee = 2800
where clinicid = 1 and serviceid = 1;

update patient
set phone = '03009998887'
where patientid = 1;

update slot
set status = 'cancelled'
where counselorid = 4 and slotno = 1;

update slot
set status = 'available'
where counselorid = 4 and slotno = 1;

update helprequest
set budget = 3500
where requestid = 3;

-- SECTION 5: ALTER

alter table counselor
add column email varchar(100);

alter table clinic
add column phone varchar(20);

alter table patient
add column gender varchar(20);

alter table counselor
modify column name varchar(150) not null;

alter table clinic
modify column name varchar(150) not null;

alter table counselor
rename column email to counselormail;

alter table patient
rename column gender to patientgender;

alter table counselor
drop column counselormail;

alter table clinic
drop column phone;

alter table patient
drop column patientgender;

-- SECTION 6: DISTINCT

select distinct city from clinic;
select distinct category from service;
select distinct role from useraccount;
select distinct qualification from counselor;
select distinct status from slot;
select distinct urgencylevel from helprequest;
select distinct language from helprequest;
select distinct city from helprequest;
select distinct tablename from auditlog;

-- SECTION 7: WHERE, AND, OR, NOT

select * from clinic where city = 'sahiwal';
select * from clinic where city = 'lahore' and avgrating >= 4;
select * from clinic where city = 'sahiwal' or city = 'lahore';
select * from clinic where not city = 'lahore';
select * from clinic where name like '%care%';
select * from clinic where avgrating between 4.0 and 4.6;
select * from offers where fee <= 2500;
select * from offers where fee between 1500 and 3000;
select * from counselor where experienceyears > 5;
select * from counselor where clinicid in (1, 2);
select * from counselor where qualification like 'phd%';
select * from slot where status = 'available';
select * from slot where status = 'available' and slotdate >= '2026-12-10';
select * from slot where not status = 'available';
select * from helprequest where urgencylevel = 'critical';
select * from helprequest where urgencylevel in ('high', 'critical');
select * from helprequest where budget >= 3000 and city = 'sahiwal';
select * from patient where dateofbirth >= '2000-01-01';
select * from useraccount where role = 'clinic staff';
select * from matchedwith where matchscore > 80;

-- SECTION 8: ORDER BY

select * from clinic order by avgrating desc;
select * from clinic order by name asc;
select * from offers order by fee asc;
select * from counselor order by experienceyears desc;
select * from slot order by slotdate asc;
select * from slot where status = 'available' order by slotdate asc, starttime asc;
select * from helprequest order by triagescore desc;
select * from helprequest where city = 'sahiwal' order by budget desc;
select * from patient order by name asc;
select * from matchedwith order by matchscore desc;
select * from auditlog order by loggedat desc;

-- SECTION 9: GROUP BY

select city, count(*) as totalclinics
from clinic
group by city
having count(*) >= 1;

select clinicid, count(*) as totalcounselors
from counselor
group by clinicid
having count(*) >= 1;

select clinicid, count(*) as totalservices
from offers
group by clinicid
having count(*) >= 1;

select counselorid, count(*) as totalslots
from slot
group by counselorid
having count(*) >= 1;

select status, count(*) as totalslots
from slot
group by status
having count(*) >= 1;

select urgencylevel, count(*) as totalrequests
from helprequest
group by urgencylevel
having count(*) >= 1;

select city, count(*) as totalrequests
from helprequest
group by city
having count(*) >= 1;

select specid, count(*) as totalrequests
from helprequest
group by specid
having count(*) >= 1;

select counselorid, count(*) as totalspecializations
from specializesin
group by counselorid
having count(*) >= 1;

select counselorid, count(*) as totallanguages
from speaks
group by counselorid
having count(*) >= 1;

select userid, count(*) as totallogs
from auditlog
group by userid
having count(*) >= 1;

-- SECTION 10: SUBQUERIES

select * from counselor
where clinicid in (select clinicid from clinic where city = 'sahiwal');

select * from clinic
where clinicid in (select clinicid from offers where fee <= 2000);

select * from clinic
where clinicid in (select clinicid from counselor);

select * from counselor
where counselorid in (select counselorid from specializesin where specid = 4);

select * from counselor
where counselorid in (select counselorid from speaks where languageid = 1);

select * from slot
where counselorid in (select counselorid from counselor where clinicid = 1);

select * from slot
where status = 'available'
and counselorid in (select counselorid from specializesin where specid = 2);

select * from helprequest
where patientid in (select patientid from patient where name = 'fatima noor');

select * from patient
where patientid in (select patientid from helprequest where urgencylevel = 'critical');

select * from helprequest
where requestid in (select requestid from books);

select * from helprequest
where requestid not in (select requestid from books);

select * from counselor
where counselorid not in (select counselorid from slot);

select * from clinic
where clinicid in (select clinicid from matchedwith where matchscore > 80);

select * from clinic
where avgrating = (select max(avgrating) from clinic);

select * from offers
where fee = (select min(fee) from offers);

select * from counselor
where experienceyears > (select avg(experienceyears) from counselor);

select * from slot
where slotdate = (select min(slotdate) from slot);

-- SECTION 11: AGGREGATE FUNCTIONS

select count(*) as resultvalue from clinic;
select count(*) as resultvalue from counselor;
select count(*) as resultvalue from patient;
select count(*) as resultvalue from helprequest;
select count(*) as resultvalue from slot;
select count(*) as resultvalue from books;
select max(avgrating) as resultvalue from clinic;
select min(avgrating) as resultvalue from clinic;
select avg(avgrating) as resultvalue from clinic;
select max(fee) as resultvalue from offers;
select min(fee) as resultvalue from offers;
select avg(fee) as resultvalue from offers;
select sum(fee) as resultvalue from offers;
select max(experienceyears) as resultvalue from counselor;
select avg(experienceyears) as resultvalue from counselor;
select max(budget) as resultvalue from helprequest;
select min(slotdate) as resultvalue from slot;
select max(slotdate) as resultvalue from slot;
select count(*) as resultvalue from slot where status = 'available';

-- SECTION 12: AGGREGATES WITH WHERE AND GROUP BY

select city, count(*) as total, max(avgrating) as bestrating
from clinic
group by city
order by total desc;

select clinicid, min(fee) as cheapest, max(fee) as costliest
from offers
group by clinicid
order by cheapest asc;

select clinicid, avg(experienceyears) as avgexperience
from counselor
group by clinicid
order by avgexperience desc;

select urgencylevel, count(*) as total, avg(budget) as avgbudget
from helprequest
group by urgencylevel
order by total desc;

select city, count(*) as total
from helprequest
where urgencylevel in ('high', 'critical')
group by city
order by total desc;

select counselorid, count(*) as freeslots, min(slotdate) as firstfree
from slot
where status = 'available'
group by counselorid
order by firstfree asc;

-- SECTION 13: INNER JOIN

select c.name, k.name from clinic c
inner join counselor k on c.clinicid = k.clinicid;

select c.name, s.servicename, o.fee from clinic c
inner join offers o on c.clinicid = o.clinicid
inner join service s on o.serviceid = s.serviceid;

select k.name, sp.specname from counselor k
inner join specializesin si on k.counselorid = si.counselorid
inner join specialization sp on si.specid = sp.specid;

select k.name, l.languagename from counselor k
inner join speaks s on k.counselorid = s.counselorid
inner join language l on s.languageid = l.languageid;

select k.name, s.slotdate, s.starttime, s.status from counselor k
inner join slot s on k.counselorid = s.counselorid;

select p.name, h.urgencylevel, h.city from patient p
inner join helprequest h on p.patientid = h.patientid;

select h.requestid, sp.specname from helprequest h
inner join specialization sp on h.specid = sp.specid;

select h.requestid, c.name, m.matchscore from helprequest h
inner join matchedwith m on h.requestid = m.requestid
inner join clinic c on m.clinicid = c.clinicid;

select u.username, a.action, a.loggedat from useraccount u
inner join auditlog a on u.userid = a.userid;

select b.requestid, k.name, s.slotdate, s.starttime from books b
inner join slot s on b.counselorid = s.counselorid and b.slotno = s.slotno
inner join counselor k on s.counselorid = k.counselorid;

select c.name, count(k.counselorid) as totalcounselors from clinic c
inner join counselor k on c.clinicid = k.clinicid
group by c.name
order by totalcounselors desc;

select c.name, count(s.slotno) as freeslots from clinic c
inner join counselor k on c.clinicid = k.clinicid
inner join slot s on k.counselorid = s.counselorid
where s.status = 'available'
group by c.name
order by freeslots desc;

select c.name, min(o.fee) as cheapestfee from clinic c
inner join offers o on c.clinicid = o.clinicid
group by c.name
order by cheapestfee asc;

-- SECTION 14: LEFT JOIN

select * from clinic a left join counselor b on a.clinicid = b.clinicid;
select * from clinic a left join offers b on a.clinicid = b.clinicid;
select * from counselor a left join slot b on a.counselorid = b.counselorid;
select * from counselor a left join specializesin b on a.counselorid = b.counselorid;
select * from counselor a left join speaks b on a.counselorid = b.counselorid;
select * from patient a left join helprequest b on a.patientid = b.patientid;
select * from helprequest a left join matchedwith b on a.requestid = b.requestid;
select * from helprequest a left join books b on a.requestid = b.requestid;
select * from slot a left join books b on a.counselorid = b.counselorid and a.slotno = b.slotno;
select * from useraccount a left join auditlog b on a.userid = b.userid;
select * from useraccount a left join clinic b on a.clinicid = b.clinicid;

-- SECTION 15: RIGHT JOIN

select * from clinic a right join counselor b on a.clinicid = b.clinicid;
select * from clinic a right join offers b on a.clinicid = b.clinicid;
select * from counselor a right join slot b on a.counselorid = b.counselorid;
select * from counselor a right join specializesin b on a.counselorid = b.counselorid;
select * from counselor a right join speaks b on a.counselorid = b.counselorid;
select * from patient a right join helprequest b on a.patientid = b.patientid;
select * from helprequest a right join matchedwith b on a.requestid = b.requestid;
select * from helprequest a right join books b on a.requestid = b.requestid;
select * from useraccount a right join auditlog b on a.userid = b.userid;
select * from useraccount a right join clinic b on a.clinicid = b.clinicid;

-- SECTION 16: FULL OUTER JOIN (LEFT JOIN UNION RIGHT JOIN)

select a.*, b.* from clinic a
left join counselor b on a.clinicid = b.clinicid
union
select a.*, b.* from clinic a
right join counselor b on a.clinicid = b.clinicid;

select a.*, b.* from counselor a
left join slot b on a.counselorid = b.counselorid
union
select a.*, b.* from counselor a
right join slot b on a.counselorid = b.counselorid;

select a.*, b.* from patient a
left join helprequest b on a.patientid = b.patientid
union
select a.*, b.* from patient a
right join helprequest b on a.patientid = b.patientid;

select a.*, b.* from helprequest a
left join books b on a.requestid = b.requestid
union
select a.*, b.* from helprequest a
right join books b on a.requestid = b.requestid;

select a.*, b.* from clinic a
left join offers b on a.clinicid = b.clinicid
union
select a.*, b.* from clinic a
right join offers b on a.clinicid = b.clinicid;

-- SECTION 17: PROJECT QUERIES (what Beacon Care actually does)

-- 17.1 MATCHING: request 3 needs anxiety (specid 1) in sahiwal, budget 2000
-- clinic must have a counselor with that specialization, be in the city,
-- and offer a service within the budget. Best rating first.
select distinct c.clinicid, c.name, c.city, c.avgrating
from clinic c
inner join counselor k on c.clinicid = k.clinicid
inner join specializesin si on k.counselorid = si.counselorid
where si.specid = 1
and c.city = 'sahiwal'
and c.clinicid in (select clinicid from offers where fee <= 2000)
order by c.avgrating desc;

-- 17.2 same match but ignoring city (shows clinics from all cities)
select distinct c.clinicid, c.name, c.city, c.avgrating
from clinic c
inner join counselor k on c.clinicid = k.clinicid
inner join specializesin si on k.counselorid = si.counselorid
where si.specid = 1
order by c.avgrating desc;

-- 17.3 counselors who speak the patient's language (urdu) for that problem
select k.name, c.name as clinicname
from counselor k
inner join clinic c on k.clinicid = c.clinicid
inner join specializesin si on k.counselorid = si.counselorid
inner join speaks sp on k.counselorid = sp.counselorid
inner join language l on sp.languageid = l.languageid
where si.specid = 1 and l.languagename = 'urdu';

-- 17.4 URGENT cases: clinics with the EARLIEST available slot first
-- (suicidal ideation = specid 4)
select c.name, min(s.slotdate) as earliestslot
from clinic c
inner join counselor k on c.clinicid = k.clinicid
inner join specializesin si on k.counselorid = si.counselorid
inner join slot s on k.counselorid = s.counselorid
where si.specid = 4 and s.status = 'available'
group by c.name
order by earliestslot asc;

-- 17.5 critical requests: first find them, then show emergency helplines
select * from helprequest where urgencylevel = 'critical';
select * from emergencyhelpline;

-- 17.6 available slots of one clinic (clinic 1)
select k.name, s.slotno, s.slotdate, s.starttime, s.endtime
from slot s
inner join counselor k on s.counselorid = k.counselorid
where k.clinicid = 1 and s.status = 'available'
order by s.slotdate asc;

-- 17.7 all bookings with counselor and urgency
select b.requestid, h.urgencylevel, k.name as counselor, s.slotdate, s.starttime
from books b
inner join helprequest h on b.requestid = h.requestid
inner join slot s on b.counselorid = s.counselorid and b.slotno = s.slotno
inner join counselor k on s.counselorid = k.counselorid;

-- 17.8 requests still waiting for a booking
select * from helprequest
where requestid not in (select requestid from books)
order by triagescore desc;

-- 17.9 patient age (derived attribute)
select name, dateofbirth, year(curdate()) - year(dateofbirth) as age
from patient;

-- 17.10 privacy: case data without patient identity (what clinic staff see)
select requestid, specid, urgencylevel, city, language, budget
from helprequest;

show tables;