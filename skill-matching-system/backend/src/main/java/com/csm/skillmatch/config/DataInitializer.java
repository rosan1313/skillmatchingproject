package com.csm.skillmatch.config;

import com.csm.skillmatch.entity.*;
import com.csm.skillmatch.enums.*;
import com.csm.skillmatch.repository.EmployeeRepository;
import com.csm.skillmatch.repository.ProjectRequirementRepository;
import com.csm.skillmatch.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Seeds the FRD section 11 sample scenario (Resources A, B, C) plus a few extra profiles
 * so every engine path can be demonstrated: bench, future availability, unavailable, transferable skill.
 * Runs only when the skills table is empty and app.seed-demo-data=true.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final SkillRepository skillRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRequirementRepository requirementRepository;

    @Value("${app.seed-demo-data:true}")
    private boolean seedEnabled;

    private final Map<String, Skill> skills = new HashMap<>();

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled || skillRepository.count() > 0) {
            log.info("Demo data seeding skipped");
            return;
        }
        log.info("Seeding demo data...");
        seedSkills();
        seedEmployees();
        seedRequirement();
        log.info("Demo data seeded");
    }

    private void seedSkills() {
        skill("Java", "Backend", "Kotlin", "L&K Core Java track");
        skill("Spring Boot", "Backend", "Spring MVC,Spring Framework", "L&K Spring Boot REST track");
        skill("Spring MVC", "Backend", "Spring Boot,Spring Framework", "L&K Spring MVC module");
        skill("REST API", "Backend", "GraphQL,SOAP", "L&K REST API design module");
        skill("MySQL", "Database", "PostgreSQL,SQL Server", "L&K SQL exercises and query tuning");
        skill("PostgreSQL", "Database", "MySQL,SQL Server", "L&K PostgreSQL module");
        skill("Docker", "DevOps", "Kubernetes,Podman", "L&K containerization exercises");
        skill("Spring Security", "Backend", "OAuth2", "L&K Spring Security module");
        skill("Angular", "Frontend", "React", "L&K Angular fundamentals");
        skill("AWS", "Cloud", "Azure", "L&K AWS cloud practitioner path");
    }

    private void seedEmployees() {
        LocalDate today = LocalDate.now();

        Employee a = employee("E1001", "Aarav Sharma", "Software Engineer", "Kolkata", ResourceStatus.BENCH, null, 78.0,
                "Oracle Certified Java Associate", "Built internal REST APIs for an HR portal (Spring Boot, 14 months)");
        addSkill(a, "Java", SkillTier.PRIMARY, 4, 48, ValidationStatus.ASSESSMENT_VERIFIED, "Practical Java assessment 82%");
        addSkill(a, "Spring Boot", SkillTier.PRIMARY, 4, 36, ValidationStatus.MANAGER_VALIDATED, "HR portal API project");
        addSkill(a, "REST API", SkillTier.SECONDARY, 4, 36, ValidationStatus.MANAGER_VALIDATED, "HR portal API project");
        addSkill(a, "MySQL", SkillTier.SECONDARY, 2, 18, ValidationStatus.SELF_REPORTED, null);
        addSkill(a, "Docker", SkillTier.TERTIARY, 2, 8, ValidationStatus.SELF_REPORTED, null);

        Employee b = employee("E1002", "Bhavna Rao", "Senior Software Engineer", "Kolkata", ResourceStatus.BENCH, null, 71.0,
                null, "Database-heavy reporting platform (MySQL tuning)");
        addSkill(b, "Java", SkillTier.PRIMARY, 5, 72, ValidationStatus.ASSESSMENT_VERIFIED, "Advanced Java assessment 91%");
        addSkill(b, "Spring Boot", SkillTier.SECONDARY, 3, 20, ValidationStatus.MANAGER_VALIDATED, "Reporting platform");
        addSkill(b, "REST API", SkillTier.SECONDARY, 4, 48, ValidationStatus.MANAGER_VALIDATED, "Reporting platform");
        addSkill(b, "MySQL", SkillTier.PRIMARY, 4, 60, ValidationStatus.ASSESSMENT_VERIFIED, "SQL practical 88%");
        addSkill(b, "Docker", SkillTier.TERTIARY, 1, 3, ValidationStatus.SELF_REPORTED, null);

        Employee c = employee("E1003", "Chirag Das", "Software Engineer", "Kolkata", ResourceStatus.BENCH, null, null,
                "Spring Professional (in progress)", "Microservices proof of concept on Docker");
        addSkill(c, "Java", SkillTier.PRIMARY, 3, 30, ValidationStatus.MANAGER_VALIDATED, "Microservice PoC");
        addSkill(c, "Spring Boot", SkillTier.PRIMARY, 4, 30, ValidationStatus.MANAGER_VALIDATED, "Microservice PoC");
        addSkill(c, "REST API", SkillTier.SECONDARY, 4, 30, ValidationStatus.SELF_REPORTED, null);
        addSkill(c, "MySQL", SkillTier.SECONDARY, 3, 24, ValidationStatus.SELF_REPORTED, null);
        addSkill(c, "Docker", SkillTier.SECONDARY, 3, 18, ValidationStatus.MANAGER_VALIDATED, "Microservice PoC");

        Employee d = employee("E1004", "Debasish Roy", "Technical Lead", "Kolkata", ResourceStatus.ALLOCATED,
                today.plusDays(45), 88.0, "AWS Solutions Architect Associate", "Led payments platform migration");
        addSkill(d, "Java", SkillTier.PRIMARY, 5, 108, ValidationStatus.ASSESSMENT_VERIFIED, "Assessment 94%");
        addSkill(d, "Spring Boot", SkillTier.PRIMARY, 5, 72, ValidationStatus.ASSESSMENT_VERIFIED, "Assessment 90%");
        addSkill(d, "REST API", SkillTier.PRIMARY, 5, 84, ValidationStatus.MANAGER_VALIDATED, "Payments platform");
        addSkill(d, "MySQL", SkillTier.SECONDARY, 4, 60, ValidationStatus.MANAGER_VALIDATED, "Payments platform");
        addSkill(d, "Docker", SkillTier.SECONDARY, 3, 30, ValidationStatus.MANAGER_VALIDATED, "Payments platform");

        Employee e = employee("E1005", "Esha Mukherjee", "Software Engineer", "Kolkata", ResourceStatus.UNAVAILABLE, null, null,
                null, "On extended leave");
        addSkill(e, "Java", SkillTier.PRIMARY, 4, 40, ValidationStatus.MANAGER_VALIDATED, null);
        addSkill(e, "Spring MVC", SkillTier.PRIMARY, 4, 36, ValidationStatus.MANAGER_VALIDATED, null);
        addSkill(e, "MySQL", SkillTier.SECONDARY, 3, 24, ValidationStatus.SELF_REPORTED, null);

        Employee f = employee("E1006", "Farhan Ali", "Software Engineer", "Bengaluru", ResourceStatus.PARTIALLY_AVAILABLE,
                today.plusDays(10), 69.0, null, "Legacy Spring MVC maintenance; Angular dashboards");
        addSkill(f, "Java", SkillTier.PRIMARY, 4, 42, ValidationStatus.MANAGER_VALIDATED, "Legacy maintenance");
        addSkill(f, "Spring MVC", SkillTier.PRIMARY, 4, 40, ValidationStatus.MANAGER_VALIDATED, "Legacy maintenance");
        addSkill(f, "REST API", SkillTier.SECONDARY, 3, 18, ValidationStatus.SELF_REPORTED, null);
        addSkill(f, "MySQL", SkillTier.SECONDARY, 3, 30, ValidationStatus.MANAGER_VALIDATED, null);
        addSkill(f, "Angular", SkillTier.SECONDARY, 4, 30, ValidationStatus.MANAGER_VALIDATED, null);

        employeeRepository.save(a);
        employeeRepository.save(b);
        employeeRepository.save(c);
        employeeRepository.save(d);
        employeeRepository.save(e);
        employeeRepository.save(f);
    }

    private void seedRequirement() {
        ProjectRequirement r = new ProjectRequirement();
        r.setProjectCode("PRJ-API-001");
        r.setProjectName("Enterprise API Modernization");
        r.setDescription("Java Spring Boot REST API Developer for a six month modernization programme");
        r.setBusinessDomain("Enterprise Software");
        r.setLocation("Kolkata");
        r.setWorkMode("Hybrid");
        r.setDurationMonths(6);
        r.setHeadcount(3);
        r.setJoiningDate(LocalDate.now().plusDays(15));
        r.setPriority("HIGH");
        r.setLocationMandatory(false);
        r.setStatus(RequirementStatus.SUBMITTED);
        r.setVersion(1);
        r.setCreatedBy("seed");
        r.setCreatedAt(LocalDateTime.now());
        require(r, "Java", true, 4, 36);
        require(r, "Spring Boot", true, 4, 24);
        require(r, "REST API", true, 4, 24);
        require(r, "MySQL", false, 3, null);
        require(r, "Docker", false, 2, null);
        requirementRepository.save(r);
    }

    // ---- helpers
    private void skill(String name, String category, String related, String learning) {
        Skill s = new Skill();
        s.setName(name);
        s.setCategory(category);
        s.setRelatedSkills(related);
        s.setLearningResource(learning);
        skills.put(name, skillRepository.save(s));
    }

    private Employee employee(String code, String name, String designation, String location, ResourceStatus status,
                              LocalDate availableFrom, Double assessment, String certs, String projects) {
        Employee e = new Employee();
        e.setEmployeeCode(code);
        e.setName(name);
        e.setDesignation(designation);
        e.setDepartment("Engineering");
        e.setLocation(location);
        e.setResourceStatus(status);
        e.setAvailableFrom(availableFrom);
        e.setAssessmentScore(assessment);
        e.setCertifications(certs);
        e.setProjectExperience(projects);
        return e;
    }

    private void addSkill(Employee e, String skillName, SkillTier tier, int proficiency, int months,
                          ValidationStatus validation, String evidence) {
        EmployeeSkill es = new EmployeeSkill();
        es.setEmployee(e);
        es.setSkill(skills.get(skillName));
        es.setTier(tier);
        es.setProficiency(proficiency);
        es.setExperienceMonths(months);
        es.setValidationStatus(validation);
        es.setEvidence(evidence);
        es.setSource("Seed data");
        es.setLastUpdated(LocalDate.now());
        e.getSkills().add(es);
    }

    private void require(ProjectRequirement r, String skillName, boolean mandatory, int minProficiency, Integer minMonths) {
        RequiredSkill rs = new RequiredSkill();
        rs.setRequirement(r);
        rs.setSkill(skills.get(skillName));
        rs.setMandatory(mandatory);
        rs.setMinProficiency(minProficiency);
        rs.setMinExperienceMonths(minMonths);
        r.getRequiredSkills().add(rs);
    }
}
