package com.csm.skillmatch.config;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

/** Logs entry, exit and execution time of every REST controller method. */
@Slf4j
@Aspect
@Component
public class LoggingAspect {

    @Around("execution(* com.csm.skillmatch.controller..*(..))")
    public Object logController(ProceedingJoinPoint pjp) throws Throwable {
        String method = pjp.getSignature().getDeclaringType().getSimpleName() + "." + pjp.getSignature().getName();
        long start = System.currentTimeMillis();
        log.debug("--> {}", method);
        try {
            Object result = pjp.proceed();
            log.debug("<-- {} completed in {} ms", method, System.currentTimeMillis() - start);
            return result;
        } catch (Throwable ex) {
            log.warn("<-- {} failed after {} ms: {}", method, System.currentTimeMillis() - start, ex.toString());
            throw ex;
        }
    }
}
