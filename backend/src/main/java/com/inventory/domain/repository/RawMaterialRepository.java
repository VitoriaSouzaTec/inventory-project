package com.inventory.domain.repository;

import com.inventory.domain.entity.RawMaterial;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class RawMaterialRepository implements PanacheRepositoryBase<RawMaterial, Long> {
}
