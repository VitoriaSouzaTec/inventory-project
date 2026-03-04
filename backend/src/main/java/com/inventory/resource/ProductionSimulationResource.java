package com.inventory.resource;

import com.inventory.dto.ProductionResultDTO;
import com.inventory.service.ProductionSimulationService;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/api/production/simulate")
@Produces(MediaType.APPLICATION_JSON)
public class ProductionSimulationResource {

    @Inject ProductionSimulationService service;

    @GET
    public ProductionResultDTO simulate() {
        return service.simulate();
    }
}
